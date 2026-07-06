const express = require("express");
const router = express.Router();
const { getWaitlist, addToWaitlist, updateWaitlistStatus, removeFromWaitlist } = require("../controllers/waitlistController");

router.get("/", getWaitlist);
router.post("/", addToWaitlist);
router.patch("/:id/status", updateWaitlistStatus);
router.delete("/:id", removeFromWaitlist);

module.exports = router;
