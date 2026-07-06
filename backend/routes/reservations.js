const express = require("express");
const router = express.Router();
const {
  getAllReservations,
  getReservation,
  createReservation,
  updateReservationStatus,
  deleteReservation,
} = require("../controllers/reservationController");

router.get("/", getAllReservations);
router.get("/:id", getReservation);
router.post("/", createReservation);
router.patch("/:id/status", updateReservationStatus);
router.delete("/:id", deleteReservation);

module.exports = router;
