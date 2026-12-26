const router = require("express").Router();
const cloudConfig = require("../config/cloudConfig");
const { requireUser, requireAdmin } = require("../middleware/auth");
const { getHostsWithUsage } = require("../services/scheduler");

let activePolicy = cloudConfig.hosts.defaultPolicy;

router.get("/", requireUser, async (req, res) => {
  const hosts = await getHostsWithUsage();
  res.json({ policy: activePolicy, osImages: cloudConfig.osImages, hosts });
});

router.patch("/policy", requireUser, requireAdmin, (req, res) => {
  const { policy } = req.body || {};
  if (!["BEST_FIT", "FIRST_FIT"].includes(policy)) {
    return res.status(400).json({ error: "Policy must be BEST_FIT or FIRST_FIT" });
  }
  activePolicy = policy;
  res.json({ policy: activePolicy });
});

module.exports = router;