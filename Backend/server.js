const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const cloudConfig = require("./config/cloudConfig");

const app = express();
app.use(cors());
app.use(express.json());

// Mandatory health endpoint for evaluators
app.get("/health", (req, res) => {
  res.status(200).json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: cloudConfig.problemNumber,
    commit: process.env.COMMIT_SHA || process.env.RENDER_GIT_COMMIT || "dev",
    dbState: mongoose.connection.readyState, // 1 = connected
  });
});

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("MongoDB connected");
    } else {
      console.log("Starting without MONGODB_URI (set before Phase 2)");
    }
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  } catch (err) {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  }
}

start();