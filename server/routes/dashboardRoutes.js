const express = require("express");
const router = express.Router();
const { getDashboardStats, getReports, setExamWeek } = require("../controllers/dashboardController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/stats", authMiddleware, getDashboardStats);
router.get("/reports", authMiddleware, getReports);
router.post("/exam-week", authMiddleware, setExamWeek);

module.exports = router;
