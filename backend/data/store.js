// In-memory data store (acts as database for this project)
const { randomUUID } = require("crypto");

const tables = [
  { id: "T01", number: 1, capacity: 2, location: "Window", status: "available" },
  { id: "T02", number: 2, capacity: 2, location: "Window", status: "available" },
  { id: "T03", number: 3, capacity: 4, location: "Main Hall", status: "available" },
  { id: "T04", number: 4, capacity: 4, location: "Main Hall", status: "available" },
  { id: "T05", number: 5, capacity: 4, location: "Main Hall", status: "available" },
  { id: "T06", number: 6, capacity: 6, location: "Main Hall", status: "available" },
  { id: "T07", number: 7, capacity: 6, location: "Patio", status: "available" },
  { id: "T08", number: 8, capacity: 8, location: "Patio", status: "available" },
  { id: "T09", number: 9, capacity: 2, location: "Patio", status: "available" },
  { id: "T10", number: 10, capacity: 6, location: "Bar", status: "available" },
  { id: "T11", number: 11, capacity: 8, location: "Bar", status: "available" },
  { id: "T12", number: 12, capacity: 10, location: "Bar", status: "available" },
];

const reservations = [];
const waitlist = [];

module.exports = { tables, reservations, waitlist, uuidv4: randomUUID };
