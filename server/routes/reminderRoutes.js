const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getReminders,
  addReminder,
  removeReminder,
  completeReminder,
} = require("../controllers/reminderController");

router.get("/", authMiddleware, getReminders);
router.post("/", authMiddleware, addReminder);
router.delete("/:id", authMiddleware, removeReminder);
router.post("/:id/log", authMiddleware, completeReminder);

module.exports = router;
