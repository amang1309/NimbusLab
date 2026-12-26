const router = require("express").Router();
const EventLog = require("../models/EventLog");
const { requireUser } = require("../middleware/auth");
const { calculateBilling } = require("../services/billing");

router.get("/billing", requireUser, async (req, res) => {
  const filterKey = req.user.role === "ADMIN" ? null : req.user.tenantKey;
  res.json(await calculateBilling(filterKey));
});

router.get("/events", requireUser, async (req, res) => {
  const query = req.user.role === "ADMIN" ? {} : { tenantKey: req.user.tenantKey };
  res.json(await EventLog.find(query).sort({ timestamp: -1 }).limit(100).lean());
});

module.exports = router;