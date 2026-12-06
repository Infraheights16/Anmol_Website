// One-time data changes for v2. Safe to run more than once: each step only
// touches documents that still need it.
//
//   npm run migrate          dev database (backend/.env)
//   npm run migrate:uat      UAT database  -- run it right AFTER v2 is
//                            deployed there, not before (the v1 site still
//                            expects the old enquiry subjects)
//
// What it does:
//   1. Enquiry subjects: "Bulk / Retail Order" -> "bulk_order" (the codes
//      in shared/enums.ts; the frontend now owns the words).
//   2. Orders: fills customer.nameWords, which the indexed name search uses.
//   3. Settings: stores today's rules (shared/settings.ts) as the
//      settings document, if there isn't one yet.
//   4. Indexes: makes the database's indexes match the models exactly
//      (creates the new ones, drops ones no model declares any more).

import { DEFAULT_SETTINGS, EnquirySubject } from "../../../shared";
import { MONGODB_URI } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import { Admin } from "../models/Admin";
import { Counter } from "../models/Counter";
import { Enquiry } from "../models/Enquiry";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { Settings } from "../models/Settings";
import { SettingsChange } from "../models/SettingsChange";
import { settingsRepository } from "../repositories/settingsRepository";
import { wordsOf } from "../utils/text";

const OLD_SUBJECTS: Record<string, EnquirySubject> = {
  "General Enquiry": EnquirySubject.General,
  "Bulk / Retail Order": EnquirySubject.BulkOrder,
  "Partnership / Distribution": EnquirySubject.Partnership,
  "Product Feedback": EnquirySubject.Feedback,
  "Something Else": EnquirySubject.Other,
};

async function main(): Promise<void> {
  await connectDB(MONGODB_URI);

  // 1. Enquiry subjects. updateMany skips validation, which is what we
  //    want: the old values would fail the new enum.
  for (const [old, code] of Object.entries(OLD_SUBJECTS)) {
    const r = await Enquiry.updateMany({ subject: old as EnquirySubject }, { $set: { subject: code } }, { timestamps: false });
    if (r.modifiedCount) console.log(`[migrate] enquiries: "${old}" -> "${code}" (${r.modifiedCount})`);
  }

  // 2. Search words for orders saved before v2. One bulkWrite round trip.
  const missing = await Order.find({ "customer.nameWords": { $exists: false } }).select("customer.name").lean();
  if (missing.length > 0) {
    await Order.bulkWrite(
      missing.map((o) => ({
        updateOne: {
          filter: { _id: o._id },
          update: { $set: { "customer.nameWords": wordsOf(o.customer.name) } },
          timestamps: false, // don't make every old order look "updated today"
        },
      }))
    );
  }
  console.log(`[migrate] orders: search words added to ${missing.length}`);

  // 3. Settings.
  const created = await settingsRepository.insertDefaultsIfMissing(DEFAULT_SETTINGS);
  console.log(`[migrate] settings: ${created ? "created with the defaults" : "already there"}`);

  // 4. Indexes.
  for (const model of [Order, Enquiry, Product, Admin, Counter, Settings, SettingsChange]) {
    const dropped = await model.syncIndexes();
    const names = (await model.listIndexes()).map((i) => i.name).join(", ");
    console.log(`[migrate] ${model.collection.name} indexes: ${names}${dropped.length ? `  (dropped: ${dropped.join(", ")})` : ""}`);
  }
}

main()
  .catch((err: Error) => {
    console.error("[migrate] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
