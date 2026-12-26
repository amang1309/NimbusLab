const mongoose = require("mongoose");

const hostSchema = new mongoose.Schema({
  hostId: { type: String, required: true, unique: true }, // host-1 .. host-4
  name: { type: String, required: true },
  physicalCores: { type: Number, required: true },
  ramGb: { type: Number, required: true },
  cpuOvercommit: { type: Number, required: true },
  status: { type: String, enum: ["ONLINE", "POWERED_OFF"], default: "ONLINE" },
});

module.exports = mongoose.model("Host", hostSchema);