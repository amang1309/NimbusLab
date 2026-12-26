const User = require("../models/User");

async function requireUser(req, res, next) {
  const user = await User.findById(req.header("x-user-id") || "").lean().catch(() => null);
  if (!user) return res.status(401).json({ error: "Unauthorized: valid x-user-id required" });
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Admin access required" });
  next();
}

module.exports = { requireUser, requireAdmin };