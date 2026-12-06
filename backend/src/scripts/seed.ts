// Loads the starting product catalogue into the database.
//
//   npm run seed            create any packs that don't exist yet (safe)
//   npm run seed -- --reset overwrite existing packs with the seed data
//
// Safe by default: running it twice, or on the live database after an
// admin has changed a price, never overwrites anything. Packs are matched
// by slug, because _id is different in every database.

import { MONGODB_URI } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import { productRepository } from "../repositories/productRepository";
import { seedProducts } from "../seed/products";

const reset = process.argv.includes("--reset");

async function seed(): Promise<void> {
  // bulkWrite skips Mongoose's schema validation, so check every item
  // against the schema first. A typo in the seed file fails here, loudly.
  await productRepository.validateSeed(seedProducts);

  await connectDB(MONGODB_URI);
  const result = await productRepository.upsertSeed(seedProducts, reset);

  console.log(
    `[seed] products: ${result.upsertedCount} created, ` +
      `${result.modifiedCount} overwritten, ` +
      `${seedProducts.length - result.upsertedCount - result.modifiedCount} left unchanged` +
      (reset ? "  (--reset)" : "")
  );
}

seed()
  .catch((err: Error) => {
    console.error("[seed] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
