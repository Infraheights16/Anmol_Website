// A message sent from the website's Contact form.

import { Schema, model, type HydratedDocument } from "mongoose";
import validator from "validator";
import { ENQUIRY_STATUSES, ENQUIRY_SUBJECTS, EnquiryStatus, ErrorCode, type EnquirySubject } from "../../../shared";
import { phoneField } from "../utils/phone";

export interface IEnquiry {
  name: string;
  phone: string;
  email: string;
  subject: EnquirySubject;
  message: string;
  status: EnquiryStatus;
  notifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export type EnquiryDoc = HydratedDocument<IEnquiry>;

const enquirySchema = new Schema<IEnquiry>(
  {
    name: {
      type: String,
      required: [true, ErrorCode.NAME_REQUIRED],
      trim: true,
      minlength: [2, ErrorCode.NAME_TOO_SHORT],
      maxlength: [80, ErrorCode.NAME_TOO_LONG],
    },

    // Cleaned to 10 digits, then checked as an Indian mobile (utils/phone.ts).
    phone: phoneField,

    email: {
      type: String,
      required: [true, ErrorCode.EMAIL_REQUIRED],
      trim: true,
      lowercase: true,
      maxlength: [120, ErrorCode.EMAIL_TOO_LONG],
      validate: { validator: (v: string) => validator.isEmail(v), message: ErrorCode.EMAIL_INVALID },
    },

    // A code from shared/enums.ts ("bulk_order"), not the words on the form.
    // The backend checks it too, because anyone can send any text with Postman.
    subject: {
      type: String,
      required: [true, ErrorCode.SUBJECT_REQUIRED],
      enum: { values: ENQUIRY_SUBJECTS, message: ErrorCode.SUBJECT_INVALID },
    },

    message: {
      type: String,
      required: [true, ErrorCode.MESSAGE_REQUIRED],
      trim: true,
      minlength: [5, ErrorCode.MESSAGE_TOO_SHORT],
      maxlength: [2000, ErrorCode.MESSAGE_TOO_LONG],
    },

    // Admin workflow: new -> replied -> closed. Never set by the public form.
    status: { type: String, enum: ENQUIRY_STATUSES, default: EnquiryStatus.New },

    // When the owner was emailed about it (null = not emailed / email off).
    notifiedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// ---- Indexes: one per way the admin panel reads enquiries ----
// "New" tab etc: filter by status, newest first.
enquirySchema.index({ status: 1, createdAt: -1 });
// "All" tab: newest first, no filter.
enquirySchema.index({ createdAt: -1 });

export const Enquiry = model<IEnquiry>("Enquiry", enquirySchema);
