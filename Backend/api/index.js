const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cloudConfig = require("../config/cloudConfig");

const app = express();
app.use(cors());
app.use(express.json());

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in Vercel env vars");
  }
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
}

app.get("/health", async (req, res) => {
  let dbError = null;
  try {
    await connectDB();
  } catch (err) {
    dbError = err && err.message ? err.message : "DB connection failed";
  }

  return res.status(200).json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: cloudConfig.problemNumber,
    commit: process.env.COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || "dev",
    dbState: mongoose.connection.readyState,
    hasMongoUri: Boolean(process.env.MONGODB_URI),
    dbError,
  });
});

module.exports = app;