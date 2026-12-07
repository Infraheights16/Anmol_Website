// The shop's rules (delivery fees, free-delivery amount, pincodes, contact
// details...) as the owner set them in the admin panel: GET /api/settings.
//
//   const settings = useSettings();
//   const contact = useContact();      // phone/email ready for links
//
// Until the answer arrives (and if it fails), the defaults from
// shared/settings.ts are used - the same values the database starts with -
// so pages render at once and never show an empty phone number. Loaded once
// per page load and shared by every component, like useProducts.

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, type PublicSettings, type ShopSettings } from "@shared";
import { api } from "../api/client";

/** The settings without the internal order flow (the API never sends it). */
function toPublic(s: ShopSettings | PublicSettings): PublicSettings {
  const copy: Partial<ShopSettings> = { ...s };
  delete copy.orderFlow;
  return copy as PublicSettings;
}

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = toPublic(DEFAULT_SETTINGS);

let cached: PublicSettings | null = null;
let inFlight: Promise<PublicSettings> | null = null;
const listeners = new Set<(s: PublicSettings) => void>();

function loadSettings(): Promise<PublicSettings> {
  if (!inFlight) {
    inFlight = api
      .get<{ settings: PublicSettings }>("/settings")
      .then((data) => {
        primeSettings(data.settings);
        return data.settings;
      })
      .catch((err: unknown) => {
        inFlight = null; // let the next mount try again
        throw err;
      });
  }
  return inFlight;
}

/** After the admin saves new settings: every mounted component updates at once. */
export function primeSettings(settings: PublicSettings | ShopSettings): void {
  const pub = toPublic(settings);
  cached = pub;
  listeners.forEach((fn) => fn(pub));
}

export function useSettings(): PublicSettings {
  const [settings, setSettings] = useState<PublicSettings>(cached ?? DEFAULT_PUBLIC_SETTINGS);

  useEffect(() => {
    listeners.add(setSettings);
    if (!cached) loadSettings().catch(() => {}); // on failure the defaults stay
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  return settings;
}

export interface ContactLinks {
  /** "+91 98765 43210" */
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  email: string;
  emailHref: string;
}

/** "9876543210" + email -> everything a link or a label needs. */
export function contactLinks(contact: PublicSettings["contact"]): ContactLinks {
  const d = contact.phone;
  return {
    phone: `+91 ${d.slice(0, 5)} ${d.slice(5)}`,
    phoneHref: `tel:+91${d}`,
    whatsappHref: `https://wa.me/91${d}`,
    email: contact.email,
    emailHref: `mailto:${contact.email}`,
  };
}

export const useContact = (): ContactLinks => contactLinks(useSettings().contact);
