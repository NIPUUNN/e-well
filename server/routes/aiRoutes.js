
const express = require("express");
const router = express.Router();

const {
  sendMessage,
  getHistory,
  getWellnessAdvice,
} = require("../controllers/aiController");

const authMiddleware = require("../middleware/authMiddleware");
const { aiLimiter } = require("../middleware/rateLimit");

router.post("/", authMiddleware, aiLimiter, sendMessage);
router.post("/chat", authMiddleware, aiLimiter, sendMessage);
router.get("/", authMiddleware, getHistory);
router.get("/wellness-coach", authMiddleware, aiLimiter, getWellnessAdvice);

module.exports = router;
