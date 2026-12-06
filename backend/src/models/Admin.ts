// The person who runs the shop. v1 has one admin, created with a script
// (npm run create-admin). There is no public sign-up page.

import { Schema, model, type HydratedDocument, type Model } from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

// bcrypt "cost": the hash is repeated 2^12 times. Slow on purpose (~250ms)
// so a stolen database can't be brute-forced quickly (Day 8).
export const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 10;

export interface IAdmin {
  email: string;
  name: string;
  passwordHash: string;
  passwordChangedAt: Date;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface IAdminMethods {
  setPassword(plain: string): Promise<void>;
  checkPassword(plain: string): Promise<boolean>;
}

export type AdminDoc = HydratedDocument<IAdmin, IAdminMethods>;
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type AdminModel = Model<IAdmin, {}, IAdminMethods, {}, AdminDoc>;

const adminSchema = new Schema<IAdmin, AdminModel, IAdminMethods>(
  {
    email: {
      type: String,
      required: true,
      unique: true, // unique index: login looks the admin up by email
      trim: true,
      lowercase: true,
      validate: { validator: (v: string) => validator.isEmail(v), message: "Not a valid email" },
    },
    name: { type: String, trim: true, default: "Owner" },

    // Never the password itself: only its bcrypt hash. select:false keeps it
    // out of every query unless we ask for it with .select("+passwordHash").
    passwordHash: { type: String, required: true, select: false },

    // Bumped whenever the password changes. Login tokens issued before this
    // moment stop working, so a reset logs out every old session.
    passwordChangedAt: { type: Date, default: Date.now },

    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

// Set (or change) the password. Hashing lives here, so no route can ever
// store a plain password by accident.
adminSchema.method("setPassword", async function (this: AdminDoc, plain: string) {
  if (typeof plain !== "string" || plain.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  this.passwordHash = await bcrypt.hash(plain, BCRYPT_ROUNDS);
  this.passwordChangedAt = new Date();
});

adminSchema.method("checkPassword", function (this: AdminDoc, plain: string) {
  return bcrypt.compare(String(plain), this.passwordHash);
});

export const Admin = model<IAdmin, AdminModel>("Admin", adminSchema);
