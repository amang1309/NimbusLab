const crypto = require("crypto");
const Host = require("../models/Host");
const User = require("../models/User");
const cloudConfig = require("../config/cloudConfig");

function hashPass(pw) {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

async function ensureSeeded() {
  const hostCount = await Host.countDocuments();
  if (hostCount === 0) {
    const docs = [];
    for (let i = 1; i <= cloudConfig.hosts.count; i++) {
      docs.push({
        hostId: `host-${i}`,
        name: `Lab-Server-0${i}`,
        physicalCores: cloudConfig.hosts.physicalCores,
        ramGb: cloudConfig.hosts.ramGb,
        cpuOvercommit: cloudConfig.hosts.cpuOvercommit,
        status: "ONLINE",
      });
    }
    await Host.insertMany(docs);
  }

  await User.updateOne(
    { email: "admin@nimbuslab.local" },
    {
      $setOnInsert: {
        name: "Lab Admin",
        email: "admin@nimbuslab.local",
        passwordHash: hashPass("Admin@123"),
        role: "ADMIN",
        tenantKey: "admin",
      },
    },
    { upsert: true }
  );

  await User.updateOne(
    { email: "student1@abes.local" },
    {
      $setOnInsert: {
        name: "Demo Student",
        email: "student1@abes.local",
        passwordHash: hashPass("Student@123"),
        role: "TENANT",
        tenantKey: "sec-a-lab1",
      },
    },
    { upsert: true }
  );
}

module.exports = { ensureSeeded, hashPass };