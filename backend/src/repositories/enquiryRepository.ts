import { ENQUIRY_STATUSES, EnquiryStatus } from "../../../shared";
import { Enquiry, type EnquiryDoc, type IEnquiry } from "../models/Enquiry";
import { countByStatus, type Page } from "./common";

/** What the public Contact form may set. Status etc. are ours to decide. */
export type NewEnquiry = Pick<IEnquiry, "name" | "phone" | "email" | "subject" | "message">;

export const enquiryRepository = {
  /** Validates against the schema (throws ValidationError) and saves. */
  create(data: NewEnquiry): Promise<EnquiryDoc> {
    return Enquiry.create(data);
  },

  /**
   * Admin list, newest first.
   * Index: { status, createdAt } with a status, { createdAt } for "all".
   */
  async list(status: EnquiryStatus | null, page: Page) {
    const filter = status ? { status } : {};
    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip(page.skip).limit(page.limit),
      Enquiry.countDocuments(filter),
    ]);
    return { enquiries, total };
  },

  countByStatus() {
    return countByStatus(Enquiry, ENQUIRY_STATUSES);
  },

  /** Sidebar badge. Index: { status, createdAt }. */
  countNew(): Promise<number> {
    return Enquiry.countDocuments({ status: EnquiryStatus.New });
  },

  setStatus(id: string, status: EnquiryStatus): Promise<EnquiryDoc | null> {
    return Enquiry.findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true } // a habit worth keeping on every update
    );
  },

  async markNotified(enquiry: EnquiryDoc): Promise<void> {
    enquiry.notifiedAt = new Date();
    await enquiry.save();
  },

  // ---- Demo data (scripts/seed-demo.ts, UAT only) ----
  /** Saves with a chosen date, as if it was sent then. */
  async insertBackdated(data: NewEnquiry & { status: EnquiryStatus }, at: Date): Promise<void> {
    await new Enquiry({ ...data, createdAt: at, updatedAt: at }).save({ timestamps: false });
  },
  async deleteAll(): Promise<void> {
    await Enquiry.deleteMany({});
  },
};
