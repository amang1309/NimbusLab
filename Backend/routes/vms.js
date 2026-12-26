const router = require("express").Router();
const Vm = require("../models/Vm");
const Host = require("../models/Host");
const EventLog = require("../models/EventLog");
const cloudConfig = require("../config/cloudConfig");
const { requireUser, requireAdmin } = require("../middleware/auth");
const { getHostsWithUsage, pickHost } = require("../services/scheduler");

router.get("/", requireUser, async (req, res) => {
  const query = req.user.role === "ADMIN" ? {} : { tenantKey: req.user.tenantKey };
  res.json(await Vm.find(query).sort({ createdAt: -1 }).lean());
});

router.post("/", requireUser, async (req, res) => {
  const { name, vcpu, ramGb, osImage } = req.body || {};
  if (!cloudConfig.osImages.includes(osImage)) {
    return res.status(400).json({ error: "Invalid OS image" });
  }
  const hosts = await getHostsWithUsage();
  const { host, reason } = pickHost(hosts, Number(vcpu), Number(ramGb), cloudConfig.hosts.defaultPolicy);

  if (!host) {
    await EventLog.create({ tenantKey: req.user.tenantKey, type: "REJECTED", vcpu, ramGb, reason });
    return res.status(400).json({ error: reason });
  }

  const vm = await Vm.create({
    name,
    ownerId: req.user._id,
    tenantKey: req.user.tenantKey,
    hostId: host.hostId,
    vcpu: Number(vcpu),
    ramGb: Number(ramGb),
    osImage,
    status: "RUNNING",
  });
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: host.hostId, type: "CREATED", vcpu: vm.vcpu, ramGb: vm.ramGb });
  res.status(201).json(vm);
});

router.post("/:id/stop", requireUser, async (req, res) => {
  const vm = await Vm.findById(req.params.id);
  if (!vm) return res.status(404).json({ error: "VM not found" });
  if (req.user.role !== "ADMIN" && vm.tenantKey !== req.user.tenantKey) return res.status(403).json({ error: "Forbidden" });

  vm.status = "STOPPED";
  await vm.save();
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: vm.hostId, type: "STOPPED", vcpu: vm.vcpu, ramGb: vm.ramGb });
  res.json(vm);
});

router.post("/:id/start", requireUser, async (req, res) => {
  const vm = await Vm.findById(req.params.id);
  if (!vm) return res.status(404).json({ error: "VM not found" });
  if (req.user.role !== "ADMIN" && vm.tenantKey !== req.user.tenantKey) return res.status(403).json({ error: "Forbidden" });

  const hosts = await getHostsWithUsage();
  const current = hosts.find((h) => h.hostId === vm.hostId);

  if (current && current.status === "ONLINE" && current.freeVcpu >= vm.vcpu && current.freeRamGb >= vm.ramGb) {
    vm.status = "RUNNING";
    await vm.save();
    await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: vm.hostId, type: "STARTED", vcpu: vm.vcpu, ramGb: vm.ramGb });
    return res.json(vm);
  }

  const { host, reason } = pickHost(hosts, vm.vcpu, vm.ramGb, cloudConfig.hosts.defaultPolicy, vm.hostId);
  if (!host) {
    await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: vm.hostId, type: "REJECTED", vcpu: vm.vcpu, ramGb: vm.ramGb, reason });
    return res.status(409).json({ error: `Restart rejected: ${reason}` });
  }

  const oldHost = vm.hostId;
  vm.hostId = host.hostId;
  vm.status = "RUNNING";
  await vm.save();
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: oldHost, targetHostId: host.hostId, type: "MIGRATED", vcpu: vm.vcpu, ramGb: vm.ramGb, reason: "Auto-migrated on restart" });
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: host.hostId, type: "STARTED", vcpu: vm.vcpu, ramGb: vm.ramGb });
  res.json(vm);
});

router.post("/:id/migrate", requireUser, requireAdmin, async (req, res) => {
  const { targetHostId } = req.body || {};
  const vm = await Vm.findById(req.params.id);
  const target = await Host.findOne({ hostId: targetHostId }).lean();
  if (!vm || !target) return res.status(404).json({ error: "VM or target host not found" });

  const hosts = await getHostsWithUsage();
  const targetUsage = hosts.find((h) => h.hostId === targetHostId);
  if (!targetUsage || targetUsage.status !== "ONLINE" || targetUsage.freeVcpu < vm.vcpu || targetUsage.freeRamGb < vm.ramGb) {
    return res.status(409).json({ error: "Target host does not have enough free capacity" });
  }

  const oldHost = vm.hostId;
  vm.hostId = targetHostId;
  await vm.save();
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: oldHost, targetHostId, type: "MIGRATED", vcpu: vm.vcpu, ramGb: vm.ramGb });
  res.json(vm);
});

router.post("/:id/terminate", requireUser, async (req, res) => {
  const vm = await Vm.findById(req.params.id);
  if (!vm) return res.status(404).json({ error: "VM not found" });
  if (req.user.role !== "ADMIN" && vm.tenantKey !== req.user.tenantKey) return res.status(403).json({ error: "Forbidden" });

  vm.status = "TERMINATED";
  await vm.save();
  await EventLog.create({ vmId: vm._id, tenantKey: vm.tenantKey, hostId: vm.hostId, type: "TERMINATED", vcpu: vm.vcpu, ramGb: vm.ramGb });
  res.json(vm);
});

module.exports = router;