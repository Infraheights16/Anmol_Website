// Small helpers shared by the admin list routes.

const PAGE_SIZE = 20;

// ?page=2 -> { page: 2, limit: 20, skip: 20 }. Junk or negative -> page 1.
function pageParams(raw) {
  const page = Math.max(1, Math.floor(Number(raw)) || 1);
  return { page, limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE };
}

// { all: 24, new: 3, confirmed: 1, ... } for the filter tabs, in one
// aggregation (Day 7's $group) instead of one count per status.
async function countByStatus(Model, statuses) {
  const rows = await Model.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const counts = { all: 0 };
  for (const s of statuses) counts[s] = 0;
  for (const r of rows) {
    counts[r._id] = r.n;
    counts.all += r.n;
  }
  return counts;
}

// Search text goes into a RegExp. Escaping stops "(" or ".*" typed in the
// search box from being treated as regex syntax (or crashing the query).
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = { PAGE_SIZE, pageParams, countByStatus, escapeRegex };
