// Loads the starting product catalogue into the database.
//
//   npm run seed            create any packs that don't exist yet (safe)
//   npm run seed -- --reset overwrite existing packs with the seed data
//
// Safe by default: running it twice, or on the live database after an
// admin has changed a price, never overwrites anything. Packs are matched
// by slug, because _id is different in every database.

const { MONGODB_URI } = require("../config/env");
const { connectDB, disconnectDB } = require("../config/db");
const Product = require("../models/Product");
const products = require("../seed/products");

const reset = process.argv.includes("--reset");

async function seed() {
  // bulkWrite skips Mongoose's schema validation, so check every item
  // against the schema first. A typo in the seed file fails here, loudly,
  // instead of writing a broken product.
  for (const p of products) await new Product(p).validate();

  await connectDB(MONGODB_URI);

  const now = new Date();

  const result = await Product.bulkWrite(
    products.map((p) =>
      reset
        ? {
            // $set writes every time: overwrite with the seed values.
            updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true },
          }
        : {
            updateOne: {
              filter: { slug: p.slug },
              // $setOnInsert only writes when the document is being created.
              update: { $setOnInsert: { ...p, createdAt: now, updatedAt: now } },
              upsert: true, // create it if no document matched the filter
              // Mongoose's timestamps would add $set: { updatedAt } here,
              // which bumps updatedAt on every run and counts each existing
              // pack as "modified". We set the timestamps ourselves above,
              // on insert only.
              timestamps: false,
            },
          }
    )
  );

  console.log(
    `[seed] products: ${result.upsertedCount} created, ` +
      `${result.modifiedCount} overwritten, ` +
      `${products.length - result.upsertedCount - result.modifiedCount} left unchanged` +
      (reset ? "  (--reset)" : "")
  );
}

seed()
  .catch((err) => {
    console.error("[seed] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
