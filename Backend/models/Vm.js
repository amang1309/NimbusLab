const mongoose = require("mongoose");

const vmSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tenantKey: { type: String, required: true },
  hostId: { type: String, required: true },
  vcpu: { type: Number, required: true },
  ramGb: { type: Number, required: true },
  osImage: { type: String, required: true },
  status: {
    type: String,
    enum: ["RUNNING", "STOPPED", "TERMINATED"],
    default: "RUNNING",
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Vm", vmSchema);