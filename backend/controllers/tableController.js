const { tables, reservations } = require("../data/store");

const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());
const ACTIVE_STATUSES = ["confirmed", "seated"];

const getActiveReservationForTable = (tableId) =>
  reservations.find((reservation) => reservation.tableId === tableId && ACTIVE_STATUSES.includes(reservation.status));

const syncReservationStatusWithTable = (table) => {
  const reservation = getActiveReservationForTable(table.id);
  if (!reservation) return;

  if (table.status === "occupied" && reservation.status === "confirmed") {
    reservation.status = "seated";
  } else if (table.status === "available") {
    if (reservation.status === "seated") {
      reservation.status = "completed";
    } else if (reservation.status === "confirmed") {
      reservation.status = "cancelled";
    }
  }
};

// GET /api/tables - all tables with live status
const getAllTables = (req, res) => {
  const now = new Date();

  reservations.forEach((reservation) => {
    if (reservation.status === "seated") {
      const end = new Date(reservation.endTime);
      if (end < now) {
        reservation.status = "completed";
        const table = tables.find((item) => item.id === reservation.tableId);
        if (table) table.status = "available";
      }
    }
  });

  res.json(tables);
};

// GET /api/tables/available?date=&time=&guests=
const getAvailableTables = (req, res) => {
  const { date, time, guests } = req.query;
  const guestCount = parseInt(guests, 10) || 1;

  if (!date || !time) {
    return res.status(400).json({ error: "date and time are required" });
  }
  if (guestCount < 1) {
    return res.status(400).json({ error: "guests must be a positive number" });
  }

  const requestedDT = new Date(`${date}T${time}`);
  if (!isValidDate(requestedDT)) {
    return res.status(400).json({ error: "date and time must be valid" });
  }

  const available = tables.filter((table) => {
    if (table.capacity < guestCount) return false;
    if (table.status === "maintenance") return false;

    const hasConflict = reservations.some((reservation) => {
      if (reservation.tableId !== table.id) return false;
      if (!ACTIVE_STATUSES.includes(reservation.status)) return false;

      const start = new Date(reservation.dateTime);
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      const reqEnd = new Date(requestedDT.getTime() + 2 * 60 * 60 * 1000);
      return requestedDT < end && reqEnd > start;
    });

    return !hasConflict;
  });

  res.json(available);
};

// PATCH /api/tables/:id/status
const updateTableStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["available", "occupied", "reserved", "maintenance"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const table = tables.find((item) => item.id === id);
  if (!table) return res.status(404).json({ error: "Table not found" });

  const activeReservation = getActiveReservationForTable(id);
  if (activeReservation) {
    const blocked = status !== table.status && status !== "occupied";
    if (blocked) {
      return res.status(409).json({
        error: `Table ${table.number} is booked for today. Change its status through reservation actions or mark it as occupied once the party is seated.`,
      });
    }
    if (status === "occupied" && activeReservation.status !== "confirmed") {
      return res.status(409).json({
        error: `Table ${table.number} already has an active reservation with status ${activeReservation.status}.`,
      });
    }
  }

  if (status === "maintenance" && activeReservation) {
    return res.status(409).json({ error: "Cannot set maintenance while there is an active reservation" });
  }

  table.status = status;
  syncReservationStatusWithTable(table);
  res.json(table);
};

module.exports = { getAllTables, getAvailableTables, updateTableStatus };
