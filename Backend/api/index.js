const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cloudConfig = require("../config/cloudConfig");
const { connectDB } = require("../services/db");
const { ensureSeeded } = require("../services/seedDefaults");

const app = express();
app.use(cors());
app.use(express.json());

// Har API call se pehle DB connect + seed ensure karo
app.use(async (req, res, next) => {
  try {
    await connectDB();
    await ensureSeeded();
    next();
  } catch (err) {
    res.status(500).json({ error: "DB init failed", details: err.message });
  }
});

// Mandatory health check
app.get("/health", (req, res) => {
  return res.status(200).json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: cloudConfig.problemNumber,
    commit: process.env.COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "dev",
    dbState: mongoose.connection.readyState,
  });
});
app.get("/", (req, res) => {
  res.status(200).json({ service: "NimbusLab Backend", status: "ok", health: "/health" });
});

// Saare routes mount karo
app.use("/api/auth", require("../routes/auth"));
app.use("/api/hosts", require("../routes/hosts"));
app.use("/api/vms", require("../routes/vms"));
app.use("/api", require("../routes/billing"));

module.exports = app;