// Creates the admin login, or resets its password.
//
//   1. put ADMIN_EMAIL and ADMIN_PASSWORD in .env (or the host's environment)
//   2. npm run create-admin
//   3. remove ADMIN_PASSWORD again - it is only needed while the script runs
//
// Running it again with a new ADMIN_PASSWORD is how a forgotten password is
// reset in v1. It also logs out every device that was logged in.
//
// Why not `npm run create-admin -- --password xyz`? Anything typed on the
// command line is saved in the shell's history file, in plain text.

import { MONGODB_URI } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import { adminRepository } from "../repositories/adminRepository";

async function main(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
  }

  await connectDB(MONGODB_URI);

  const existing = await adminRepository.findByEmail(email);
  const admin = existing ?? adminRepository.newAdmin(email);

  await admin.setPassword(password); // hashes it; checks the minimum length
  await admin.save();

  console.log(
    existing ? `[admin] Password updated for ${email} (old logins are signed out)` : `[admin] Created admin ${email}`
  );
  console.log("[admin] You can now remove ADMIN_PASSWORD from the environment.");
}

main()
  .catch((err: Error) => {
    console.error("[admin] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
