// Reading and changing the shop's rules (shared/settings.ts).
//
//   getSettings()      the current rules: from the database, with the
//                      defaults filling in anything missing or broken, and
//                      kept in memory for 30 seconds
//   updateSettings()   the admin's Settings page: check every value, save,
//                      write an audit record, forget the cached copy
//
// Safety: a broken value in the database (say a fee of -5 typed straight
// into Atlas) is logged and replaced by its default, so the shop keeps
// taking orders instead of failing.

import validator from "validator";
import {
  DEFAULT_SETTINGS,
  EDITABLE_SETTINGS,
  ErrorCode,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  SLOTS,
  isOneOf,
  type EditableSettings,
  type OrderStatus,
  type PublicSettings,
  type ShopSettings,
} from "../../../shared";
import type { AdminDoc } from "../models/Admin";
import { settingsRepository } from "../repositories/settingsRepository";
import { normalisePhone } from "../utils/phone";

type Key = keyof ShopSettings;
type FieldErrors = Record<string, ErrorCode>;

// ---- Checks: one per setting. Each returns the cleaned value, or errors
// keyed by the field path the form shows them under ("serviceableAreas.1.city").

type Check<K extends Key> = (raw: unknown) => { value: ShopSettings[K] } | { errors: FieldErrors };

const wholeNumber = (min: number, max: number, code: ErrorCode, key: Key) => (raw: unknown) =>
  typeof raw === "number" && Number.isInteger(raw) && raw >= min && raw <= max
    ? { value: raw }
    : { errors: { [key]: code } };

function uniqueSubset<T extends string>(list: readonly T[], code: ErrorCode, key: Key) {
  return (raw: unknown) => {
    if (!Array.isArray(raw)) return { errors: { [key]: code } };
    const picked = list.filter((v) => raw.includes(v)); // known values only, in the standard order
    return picked.length > 0 && picked.length === new Set(raw).size ? { value: picked } : { errors: { [key]: code } };
  };
}

const CHECKS: { [K in Key]: Check<K> } = {
  deliveryFee: wholeNumber(0, 10_000, ErrorCode.DELIVERY_FEE_INVALID, "deliveryFee"),
  expressFee: wholeNumber(0, 10_000, ErrorCode.EXPRESS_FEE_INVALID, "expressFee"),
  freeDeliveryAbove: wholeNumber(0, 100_000, ErrorCode.FREE_DELIVERY_INVALID, "freeDeliveryAbove"),
  maxQtyPerPack: wholeNumber(1, 500, ErrorCode.MAX_QTY_INVALID, "maxQtyPerPack"),

  serviceableAreas: (raw) => {
    if (!Array.isArray(raw) || raw.length === 0) return { errors: { serviceableAreas: ErrorCode.AREAS_REQUIRED } };
    const errors: FieldErrors = {};
    const seen = new Set<string>();
    const value = raw.map((row: unknown, i) => {
      const r = (row ?? {}) as { pincode?: unknown; city?: unknown };
      const pincode = String(r.pincode ?? "").trim();
      const city = String(r.city ?? "").trim();
      if (!validator.isPostalCode(pincode, "IN")) errors[`serviceableAreas.${i}.pincode`] = ErrorCode.AREA_PINCODE_INVALID;
      else if (seen.has(pincode)) errors[`serviceableAreas.${i}.pincode`] = ErrorCode.AREA_PINCODE_DUPLICATE;
      if (city.length < 2 || city.length > 60) errors[`serviceableAreas.${i}.city`] = ErrorCode.AREA_CITY_REQUIRED;
      seen.add(pincode);
      return { pincode, city };
    });
    return Object.keys(errors).length ? { errors } : { value };
  },

  slots: uniqueSubset(SLOTS, ErrorCode.SLOTS_REQUIRED, "slots"),
  paymentMethods: uniqueSubset(PAYMENT_METHODS, ErrorCode.PAYMENT_METHODS_REQUIRED, "paymentMethods"),

  contact: (raw) => {
    const r = (raw ?? {}) as { phone?: unknown; email?: unknown };
    const phone = String(normalisePhone(String(r.phone ?? "")));
    const email = String(r.email ?? "").trim().toLowerCase();
    const errors: FieldErrors = {};
    if (!/^\d{10}$/.test(phone) || !validator.isMobilePhone(phone, "en-IN")) errors["contact.phone"] = ErrorCode.PHONE_INVALID;
    if (!validator.isEmail(email)) errors["contact.email"] = ErrorCode.EMAIL_INVALID;
    return Object.keys(errors).length ? { errors } : { value: { phone, email } };
  },

  // Every status must be listed, and may only lead to real, OTHER statuses.
  orderFlow: (raw) => {
    const flow = (raw ?? {}) as Record<string, unknown>;
    const value = {} as Record<OrderStatus, OrderStatus[]>;
    for (const status of ORDER_STATUSES) {
      const next = flow[status];
      if (!Array.isArray(next) || !next.every((n) => isOneOf(ORDER_STATUSES, n) && n !== status)) {
        return { errors: { orderFlow: ErrorCode.ORDER_FLOW_INVALID } };
      }
      value[status] = [...new Set(next as OrderStatus[])];
    }
    return { value };
  },
};

function check<K extends Key>(key: K, raw: unknown) {
  return CHECKS[key](raw);
}

// ---- Reading, with a short in-memory cache ----

// Every order and pincode check needs the rules; reading MongoDB each time
// would add a round trip to all of them. 30 seconds is short enough that an
// admin's change reaches every running copy of the API quickly. (Netlify
// may run several copies at once; each keeps its own cache.)
const CACHE_MS = 30_000;
let cache: { value: ShopSettings; until: number } | null = null;

/** The stored document, with the default used for anything missing or broken. */
function withDefaults(stored: Partial<ShopSettings> | null): ShopSettings {
  const result = { ...DEFAULT_SETTINGS } as Record<Key, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS) as Key[]) {
    if (stored?.[key] === undefined) continue; // never saved: default
    const r = check(key, stored[key]);
    if ("value" in r) result[key] = r.value;
    else console.warn(`[settings] Stored "${key}" is invalid, using the default instead`);
  }
  return result as unknown as ShopSettings;
}

export async function getSettings(): Promise<ShopSettings> {
  if (cache && cache.until > Date.now()) return cache.value;
  const value = withDefaults(await settingsRepository.load());
  cache = { value, until: Date.now() + CACHE_MS };
  return value;
}

/** The rules the public website needs (GET /api/settings). */
export function publicSettings(s: ShopSettings): PublicSettings {
  const { orderFlow: _internal, ...rest } = s;
  return rest;
}

// ---- Changing ----

export type UpdateResult = { ok: true; settings: ShopSettings } | { ok: false; errors: FieldErrors };

/**
 * Apply the admin's edits. Only EDITABLE_SETTINGS are accepted; anything
 * else in the body is ignored. All-or-nothing: if any value is wrong,
 * nothing is saved and every problem is returned at once.
 */
export async function updateSettings(body: unknown, admin: AdminDoc): Promise<UpdateResult> {
  const input = (body ?? {}) as Partial<Record<keyof EditableSettings, unknown>>;
  const current = await getSettings();
  const next: ShopSettings = structuredClone(current);
  const errors: FieldErrors = {};

  for (const key of EDITABLE_SETTINGS) {
    if (input[key] === undefined) continue;
    const r = check(key, input[key]);
    if ("errors" in r) Object.assign(errors, r.errors);
    else (next as Record<Key, unknown>)[key] = r.value;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  // What actually changed, for the audit log (compared as JSON).
  const changes = EDITABLE_SETTINGS.filter((k) => JSON.stringify(current[k]) !== JSON.stringify(next[k])).map(
    (field) => ({ field, from: current[field], to: next[field] })
  );
  if (changes.length === 0) return { ok: true, settings: current };

  await settingsRepository.save(next);
  await settingsRepository.recordChange({ admin: { id: admin._id, email: admin.email }, changes });
  cache = null; // this copy of the API sees the change at once
  return { ok: true, settings: next };
}

/** Tests and scripts: forget the cached copy. */
export function clearSettingsCache(): void {
  cache = null;
}
