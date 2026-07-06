const { waitlist, uuidv4 } = require("../data/store");

// GET /api/waitlist
const getWaitlist = (req, res) => {
  const active = waitlist
    .filter((entry) => ["waiting", "notified"].includes(entry.status))
    .sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt))
    .map((entry, idx) => ({ ...entry, position: idx + 1 }));

  res.json(active);
};

// POST /api/waitlist
const addToWaitlist = (req, res) => {
  const { customerName, customerPhone, guests, notes } = req.body;
  const guestCount = parseInt(guests, 10);

  if (!customerName || !customerPhone || !guests) {
    return res.status(400).json({ error: "customerName, customerPhone, guests are required" });
  }
  if (!Number.isInteger(guestCount) || guestCount < 1) {
    return res.status(400).json({ error: "guests must be a positive number" });
  }

  const aheadCount = waitlist.filter((entry) => ["waiting", "notified"].includes(entry.status)).length;
  const estimatedWait = aheadCount * 15;

  const entry = {
    id: uuidv4(),
    customerName,
    customerPhone,
    guests: guestCount,
    notes: notes || "",
    status: "waiting",
    joinedAt: new Date().toISOString(),
    estimatedWaitMinutes: estimatedWait,
    position: aheadCount + 1,
  };

  waitlist.push(entry);
  res.status(201).json(entry);
};

// PATCH /api/waitlist/:id/status
const updateWaitlistStatus = (req, res) => {
  const { status } = req.body;
  const validStatuses = ["waiting", "notified", "seated", "left"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const entry = waitlist.find((item) => item.id === req.params.id);
  if (!entry) return res.status(404).json({ error: "Waitlist entry not found" });

  entry.status = status;
  if (status === "notified") entry.notifiedAt = new Date().toISOString();
  if (status === "seated") entry.seatedAt = new Date().toISOString();

  const active = waitlist
    .filter((item) => ["waiting", "notified"].includes(item.status))
    .sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt));

  active.forEach((item, idx) => {
    item.position = idx + 1;
    item.estimatedWaitMinutes = idx * 15;
  });

  res.json(entry);
};

// DELETE /api/waitlist/:id
const removeFromWaitlist = (req, res) => {
  const idx = waitlist.findIndex((entry) => entry.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Waitlist entry not found" });

  const [removed] = waitlist.splice(idx, 1);
  res.json({ message: "Removed from waitlist", entry: removed });
};

module.exports = { getWaitlist, addToWaitlist, updateWaitlistStatus, removeFromWaitlist };
