const router = require("express").Router();
const User = require("../models/User");
const { hashPass } = require("../services/seedDefaults");

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || "").toLowerCase().trim() }).lean();
  if (!user || user.passwordHash !== hashPass(String(password || ""))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  res.json({ userId: user._id, name: user.name, role: user.role, tenantKey: user.tenantKey });
});

module.exports = router;