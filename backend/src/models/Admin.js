// The person who runs the shop. v1 has one admin, created with a script
// (npm run create-admin). There is no public sign-up page.

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

// bcrypt "cost": the hash is repeated 2^12 times. Slow on purpose (~250ms)
// so a stolen database can't be brute-forced quickly (Day 8).
const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 10;

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: { validator: (v) => validator.isEmail(v), message: "Not a valid email" },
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
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

// Set (or change) the password. Hashing lives here, so no route can ever
// store a plain password by accident.
adminSchema.methods.setPassword = async function (plain) {
  if (typeof plain !== "string" || plain.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  this.passwordHash = await bcrypt.hash(plain, BCRYPT_ROUNDS);
  this.passwordChangedAt = new Date();
};

adminSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(String(plain), this.passwordHash);
};

const Admin = mongoose.model("Admin", adminSchema);

module.exports = { Admin, BCRYPT_ROUNDS };
