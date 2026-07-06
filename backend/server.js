const express = require("express");
const cors = require("cors");
const reservationRoutes = require("./routes/reservations");
const tableRoutes = require("./routes/tables");
const waitlistRoutes = require("./routes/waitlist");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// Routes
app.use("/api/reservations", reservationRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/waitlist", waitlistRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "TableReserve API is running", timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`TableReserve backend running on http://localhost:${PORT}`);
});
