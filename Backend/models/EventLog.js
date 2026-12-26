const mongoose = require("mongoose");

const eventLogSchema = new mongoose.Schema({
  vmId: { type: mongoose.Schema.Types.ObjectId, ref: "Vm" },
  tenantKey: { type: String, required: true },
  hostId: { type: String },
  targetHostId: { type: String },
  type: {
    type: String,
    enum: ["CREATED", "STARTED", "STOPPED", "TERMINATED", "MIGRATED", "REJECTED"],
    required: true,
  },
  vcpu: { type: Number, default: 0 },
  ramGb: { type: Number, default: 0 },
  reason: { type: String, default: "" },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("EventLog", eventLogSchema);