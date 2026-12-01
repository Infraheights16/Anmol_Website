// GET   /api/admin/enquiries?status=new&page=1
// PATCH /api/admin/enquiries/:id   { status: "replied" | "closed" | "new" }

const express = require("express");
const { Enquiry, STATUSES } = require("../../models/Enquiry");
const { countByStatus, pageParams } = require("./helpers");
const HttpError = require("../../utils/HttpError");

const router = express.Router();

router.get("/", async (req, res) => {
  const filter = {};
  const status = String(req.query.status || "");
  if (status && status !== "all") {
    if (!STATUSES.includes(status)) throw new HttpError(400, "Unknown status");
    filter.status = status;
  }

  const { page, limit, skip } = pageParams(req.query.page);

  const [enquiries, total, counts] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Enquiry.countDocuments(filter),
    countByStatus(Enquiry, STATUSES),
  ]);

  res.json({ enquiries, total, page, pages: Math.max(1, Math.ceil(total / limit)), counts });
});

router.patch("/:id", async (req, res) => {
  // Only the status may change. The customer's words are never edited.
  const status = req.body?.status;
  if (!STATUSES.includes(status)) throw new HttpError(400, "Unknown status");

  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { returnDocument: "after", runValidators: true } // a habit worth keeping on every update
  );
  if (!enquiry) throw new HttpError(404, "Enquiry not found");
  res.json({ enquiry });
});

module.exports = router;
