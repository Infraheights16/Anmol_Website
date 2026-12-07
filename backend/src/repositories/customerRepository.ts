import { Customer, type CustomerDoc } from "../models/Customer";

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export const customerRepository = {
  findById(id: string): Promise<CustomerDoc | null> {
    return Customer.findById(id);
  },

  /**
   * First sign-in creates the customer; later ones refresh their name,
   * email and photo from Google. One atomic upsert, keyed on Google's sub.
   * Returns the customer and whether they are new.
   */
  async upsertFromGoogle(p: GoogleProfile): Promise<{ customer: CustomerDoc; isNew: boolean }> {
    const result = await Customer.findOneAndUpdate(
      { googleSub: p.sub },
      { $set: { email: p.email, name: p.name, picture: p.picture, lastLoginAt: new Date() } },
      { upsert: true, returnDocument: "after", runValidators: true, includeResultMetadata: true }
    );
    return { customer: result.value as CustomerDoc, isNew: !result.lastErrorObject?.updatedExisting };
  },
};
