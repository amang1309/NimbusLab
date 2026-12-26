const Host = require("../models/Host");
const Vm = require("../models/Vm");
const cloudConfig = require("../config/cloudConfig");

async function getHostsWithUsage() {
  const hosts = await Host.find().sort({ hostId: 1 }).lean();
  const runningVms = await Vm.find({ status: "RUNNING" }).lean();

  return hosts.map((host) => {
    const usedVcpu = runningVms
      .filter((vm) => vm.hostId === host.hostId)
      .reduce((sum, vm) => sum + vm.vcpu, 0);
    const usedRamGb = runningVms
      .filter((vm) => vm.hostId === host.hostId)
      .reduce((sum, vm) => sum + vm.ramGb, 0);
    const maxVcpu = Math.floor(host.physicalCores * host.cpuOvercommit);

    return {
      ...host,
      maxVcpu,
      maxRamGb: host.ramGb,
      usedVcpu,
      usedRamGb,
      freeVcpu: maxVcpu - usedVcpu,
      freeRamGb: host.ramGb - usedRamGb,
    };
  });
}

function pickHost(hostsWithUsage, vcpu, ramGb, policy, excludeHostId = null) {
  const activePolicy = policy || cloudConfig.hosts.defaultPolicy;
  const online = hostsWithUsage.filter((h) => h.status === "ONLINE" && h.hostId !== excludeHostId);
  const fitting = online.filter((h) => h.freeVcpu >= vcpu && h.freeRamGb >= ramGb);

  if (!fitting.length) {
    const maxRam = online.reduce((m, h) => Math.max(m, h.freeRamGb), 0);
    return {
      host: null,
      reason: maxRam < ramGb ? `no host has ${ramGb} GB free RAM` : `no host has ${vcpu} free vCPU`,
    };
  }

  if (activePolicy === "FIRST_FIT") return { host: fitting[0], reason: null };

  fitting.sort(
    (a, b) => a.freeRamGb - ramGb + (a.freeVcpu - vcpu) - (b.freeRamGb - ramGb + (b.freeVcpu - vcpu))
  );
  return { host: fitting[0], reason: null };
}

module.exports = { getHostsWithUsage, pickHost };