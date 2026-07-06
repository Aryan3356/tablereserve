const express = require("express");
const router = express.Router();
const { getAllTables, getAvailableTables, updateTableStatus } = require("../controllers/tableController");

router.get("/", getAllTables);
router.get("/available", getAvailableTables);
router.patch("/:id/status", updateTableStatus);

module.exports = router;
