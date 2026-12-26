module.exports = {
  problemNumber: 1,
  hosts: {
    count: 4,
    physicalCores: 16,
    ramGb: 32,
    cpuOvercommit: 1.5, // 16 * 1.5 = 24 vCPU per host; RAM is never overcommitted
    defaultPolicy: "BEST_FIT", // Admin can switch to "FIRST_FIT"
  },
  billing: {
    vcpuPerHour: 3,     // ₹3 per vCPU-hour
    ramGbPerHour: 0.5,  // ₹0.50 per GB-hour
  },
  osImages: [
    "Ubuntu 24.04",
    "Debian 12",
    "Rocky Linux 9",
    "Windows Server 2022",
  ],
};