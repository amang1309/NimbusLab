const EventLog = require("../models/EventLog");
const Vm = require("../models/Vm");
const cloudConfig = require("../config/cloudConfig");

async function calculateBilling(filterTenantKey = null) {
  const vms = await Vm.find(filterTenantKey ? { tenantKey: filterTenantKey } : {}).lean();
  const logs = await EventLog.find({ vmId: { $in: vms.map((v) => v._id) } }).sort({ timestamp: 1 }).lean();

  const byVm = new Map();
  for (const log of logs) {
    const k = String(log.vmId);
    if (!byVm.has(k)) byVm.set(k, []);
    byVm.get(k).push(log);
  }

  const now = Date.now();
  const tenantTotals = {};
  const items = vms.map((vm) => {
    let start = null;
    let ms = 0;

    for (const ev of byVm.get(String(vm._id)) || []) {
      const t = new Date(ev.timestamp).getTime();
      if (ev.type === "CREATED" || ev.type === "STARTED") {
        if (start === null) start = t;
      } else if (ev.type === "STOPPED" || ev.type === "TERMINATED" || ev.type === "MIGRATED") {
        if (start !== null) {
          ms += Math.max(0, t - start);
          start = ev.type === "MIGRATED" ? t : null;
        }
      }
    }
    if (vm.status === "RUNNING" && start !== null) ms += Math.max(0, now - start);

    const hours = ms / 3600000;
    const amount = hours * (vm.vcpu * cloudConfig.billing.vcpuPerHour + vm.ramGb * cloudConfig.billing.ramGbPerHour);

    if (!tenantTotals[vm.tenantKey]) tenantTotals[vm.tenantKey] = { tenantKey: vm.tenantKey, hours: 0, amount: 0 };
    tenantTotals[vm.tenantKey].hours += hours;
    tenantTotals[vm.tenantKey].amount += amount;

    return { vmId: vm._id, name: vm.name, tenantKey: vm.tenantKey, status: vm.status, hours: +hours.toFixed(4), amount: +amount.toFixed(2) };
  });

  return {
    tenants: Object.values(tenantTotals).map((t) => ({ ...t, hours: +t.hours.toFixed(4), amount: +t.amount.toFixed(2) })),
    items,
  };
}

module.exports = { calculateBilling };