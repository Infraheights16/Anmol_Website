import { Admin, type AdminDoc } from "../models/Admin";

export const adminRepository = {
  findById(id: string): Promise<AdminDoc | null> {
    return Admin.findById(id);
  },

  findByEmail(email: string): Promise<AdminDoc | null> {
    return Admin.findOne({ email });
  },

  /** With the password hash, which every other query leaves out. Login only. */
  findByEmailForLogin(email: string): Promise<AdminDoc | null> {
    return Admin.findOne({ email }, "+passwordHash");
  },

  newAdmin(email: string): AdminDoc {
    return new Admin({ email });
  },

  async recordLogin(admin: AdminDoc): Promise<void> {
    admin.lastLoginAt = new Date();
    await admin.save();
  },
};
