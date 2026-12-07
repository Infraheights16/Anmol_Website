import { Product, type IProduct, type ProductDoc } from "../models/Product";

// Fields the public site needs. isActive, sortOrder and timestamps are
// internal, so they're left out (a "projection", Day 8).
const PUBLIC_FIELDS = "slug name eggCount packLabel pitch description image tagColour tagName badge price mrp inStock";

/** The fields the admin may change in v1. Name, slug, photo etc. come later. */
export type ProductEdit = Partial<Pick<IProduct, "price" | "mrp" | "inStock" | "isActive">>;

/** A product as written in seed/products.ts. */
export type ProductSeed = Omit<IProduct, "isActive" | "createdAt" | "updatedAt">;

export const productRepository = {
  /** The shop page: active packs, in display order. Index: { isActive, sortOrder }. */
  listPublic(): Promise<ProductDoc[]> {
    return Product.find({ isActive: true }).sort({ sortOrder: 1 }).select(PUBLIC_FIELDS);
  },

  /** One active pack by slug. Index: slug (unique). */
  findPublicBySlug(slug: string): Promise<ProductDoc | null> {
    return Product.findOne({ slug: slug.toLowerCase(), isActive: true }).select(PUBLIC_FIELDS);
  },

  /** Admin: every pack, hidden ones too. */
  listAll(): Promise<ProductDoc[]> {
    return Product.find().sort({ sortOrder: 1 });
  },

  /** Checkout: the active packs among these ids. */
  findActiveByIds(ids: string[]): Promise<ProductDoc[]> {
    return Product.find({ _id: { $in: ids }, isActive: true });
  },

  /**
   * Admin edit: load -> change -> save(), so EVERY schema check runs with
   * the whole document in view, including "MRP must be at least the price",
   * which needs both fields at once. Returns null if there's no such pack.
   */
  async update(id: string, changes: ProductEdit): Promise<ProductDoc | null> {
    const product = await Product.findById(id);
    if (!product) return null;
    product.set(changes);
    await product.save();
    return product;
  },

  /** Throws a ValidationError if a seed entry breaks a schema rule. */
  async validateSeed(products: ProductSeed[]): Promise<void> {
    for (const p of products) await new Product(p).validate();
  },

  /**
   * Seed: create packs that don't exist yet (matched by slug).
   * overwrite=true also resets existing packs to the seed values.
   */
  async upsertSeed(products: ProductSeed[], overwrite: boolean) {
    const now = new Date();
    return Product.bulkWrite(
      products.map((p) =>
        overwrite
          ? // $set writes every time: overwrite with the seed values.
            { updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true } }
          : {
              updateOne: {
                filter: { slug: p.slug },
                // $setOnInsert only writes when the document is being created.
                update: { $setOnInsert: { ...p, createdAt: now, updatedAt: now } },
                upsert: true,
                // Mongoose's timestamps would add $set: { updatedAt } here,
                // which bumps updatedAt on every run. We set them ourselves.
                timestamps: false,
              },
            }
      )
    );
  },
};
