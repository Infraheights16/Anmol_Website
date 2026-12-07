// GET   /api/admin/enquiries?status=new&page=1
// PATCH /api/admin/enquiries/:id   { status: "replied" | "closed" | "new" }

import { Router } from "express";
import { ENQUIRY_STATUSES, ErrorCode, isOneOf } from "../../../../shared";
import { enquiryRepository } from "../../repositories/enquiryRepository";
import { AppError } from "../../utils/AppError";
import { pageCount, pageParams, statusParam } from "./helpers";

export const enquiryRoutes = Router();

enquiryRoutes.get("/", async (req, res) => {
  const status = statusParam(req.query.status, ENQUIRY_STATUSES);
  const page = pageParams(req.query.page);

  const [{ enquiries, total }, counts] = await Promise.all([
    enquiryRepository.list(status, page),
    enquiryRepository.countByStatus(),
  ]);
  res.json({ enquiries, total, page: page.page, pages: pageCount(total), counts });
});

enquiryRoutes.patch("/:id", async (req, res) => {
  // Only the status may change. The customer's words are never edited.
  const status: unknown = req.body?.status;
  if (!isOneOf(ENQUIRY_STATUSES, status)) throw new AppError(400, ErrorCode.UNKNOWN_STATUS);

  const enquiry = await enquiryRepository.setStatus(req.params.id, status);
  if (!enquiry) throw new AppError(404, ErrorCode.ENQUIRY_NOT_FOUND);
  res.json({ enquiry });
});
