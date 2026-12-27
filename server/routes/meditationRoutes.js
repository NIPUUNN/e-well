const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { saveSession, getSessions } = require("../controllers/meditationController");

router.get("/", authMiddleware, getSessions);
router.post("/", authMiddleware, saveSession);

module.exports = router;
