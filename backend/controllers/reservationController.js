const { tables, reservations, uuidv4 } = require("../data/store");

const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());
const ACTIVE_STATUSES = ["confirmed", "seated"];

const hasTableConflict = (tableId, requestedDT, skipReservationId = null) => {
  const reqEnd = new Date(requestedDT.getTime() + 2 * 60 * 60 * 1000);

  return reservations.some((reservation) => {
    if (reservation.id === skipReservationId) return false;
    if (reservation.tableId !== tableId) return false;
    if (!ACTIVE_STATUSES.includes(reservation.status)) return false;

    const start = new Date(reservation.dateTime);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    return requestedDT < end && reqEnd > start;
  });
};

// GET /api/reservations
const getAllReservations = (req, res) => {
  const { date, status } = req.query;
  let result = [...reservations];

  if (date) {
    result = result.filter((reservation) => reservation.dateTime.startsWith(date));
  }
  if (status) {
    result = result.filter((reservation) => reservation.status === status);
  }

  const enriched = result.map((reservation) => ({
    ...reservation,
    table: tables.find((table) => table.id === reservation.tableId) || null,
  }));

  res.json(enriched.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime)));
};

// GET /api/reservations/:id
const getReservation = (req, res) => {
  const reservation = reservations.find((item) => item.id === req.params.id);
  if (!reservation) return res.status(404).json({ error: "Reservation not found" });

  res.json({
    ...reservation,
    table: tables.find((table) => table.id === reservation.tableId) || null,
  });
};

// POST /api/reservations
const createReservation = (req, res) => {
  const { customerName, customerPhone, customerEmail, tableId, dateTime, guests, notes } = req.body;
  const guestCount = parseInt(guests, 10);

  if (!customerName || !customerPhone || !tableId || !dateTime || !guests) {
    return res.status(400).json({ error: "customerName, customerPhone, tableId, dateTime, guests are required" });
  }
  if (!Number.isInteger(guestCount) || guestCount < 1) {
    return res.status(400).json({ error: "guests must be a positive number" });
  }
  if (!isValidDate(dateTime)) {
    return res.status(400).json({ error: "dateTime must be a valid date and time" });
  }

  const table = tables.find((item) => item.id === tableId);
  if (!table) return res.status(404).json({ error: "Table not found" });
  if (table.status === "maintenance") {
    return res.status(400).json({ error: "Table is under maintenance" });
  }
  if (table.status !== "available") {
    return res.status(409).json({ error: "Table is not available for reservation" });
  }
  if (table.capacity < guestCount) {
    return res.status(400).json({ error: `Table capacity (${table.capacity}) is less than guest count (${guestCount})` });
  }

  const requestedDT = new Date(dateTime);
  if (hasTableConflict(tableId, requestedDT)) {
    return res.status(409).json({ error: "Table is already reserved for that time slot" });
  }

  const reservation = {
    id: uuidv4(),
    customerName,
    customerPhone,
    customerEmail: customerEmail || "",
    tableId,
    dateTime,
    endTime: new Date(requestedDT.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    guests: guestCount,
    notes: notes || "",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  reservations.push(reservation);
  table.status = "reserved";

  res.status(201).json({ ...reservation, table });
};

// PATCH /api/reservations/:id/status
const updateReservationStatus = (req, res) => {
  const { status } = req.body;
  const validStatuses = ["confirmed", "seated", "completed", "cancelled", "no-show"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const reservation = reservations.find((item) => item.id === req.params.id);
  if (!reservation) return res.status(404).json({ error: "Reservation not found" });

  const prevStatus = reservation.status;
  const table = tables.find((item) => item.id === reservation.tableId);
  if (status === "seated" && table?.status === "maintenance") {
    return res.status(400).json({ error: "Table is under maintenance" });
  }

  reservation.status = status;

  if (table) {
    if (status === "seated") table.status = "occupied";
    else if (["completed", "cancelled", "no-show"].includes(status)) table.status = "available";
    else if (status === "confirmed") table.status = "reserved";
  }

  res.json({ ...reservation, table, prevStatus });
};

// DELETE /api/reservations/:id
const deleteReservation = (req, res) => {
  const idx = reservations.findIndex((item) => item.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Reservation not found" });

  const [removed] = reservations.splice(idx, 1);
  const table = tables.find((item) => item.id === removed.tableId);
  if (table && removed.status !== "seated") table.status = "available";

  res.json({ message: "Reservation deleted", reservation: removed });
};

module.exports = { getAllReservations, getReservation, createReservation, updateReservationStatus, deleteReservation };
