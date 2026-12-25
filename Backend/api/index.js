const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cloudConfig = require("../config/cloudConfig");

const app = express();
app.use(cors());
app.use(express.json());

let isConnected = false;
async function connectDB() {
  if (isConnected || mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) return;
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

app.get("/health", async (req, res) => {
  try {
    await connectDB();
  } catch (_) {}
  res.status(200).json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: cloudConfig.problemNumber,
    commit: process.env.COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "dev",
    dbState: mongoose.connection.readyState
  });
});

module.exports = app;