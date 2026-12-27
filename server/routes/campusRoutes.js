const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const campusController = require("../controllers/campusController");

router.get("/overview", authMiddleware, campusController.getOverview);
router.post("/wind-down", authMiddleware, campusController.saveWindDown);
router.get("/insights", authMiddleware, campusController.getInsights);
router.get("/counselor-summary", authMiddleware, campusController.getCounselorSummary);
router.get("/fitness", authMiddleware, campusController.getFitness);
router.post("/fitness/join", authMiddleware, campusController.joinFitness);
router.post("/fitness/stretch", authMiddleware, campusController.logStretch);
router.get("/community/pulse", authMiddleware, campusController.getPulse);
router.post("/community/checkin", authMiddleware, campusController.savePulse);
router.get("/buddy", authMiddleware, campusController.getBuddy);
router.post("/buddy", authMiddleware, campusController.saveBuddy);
router.post("/buddy/ping", authMiddleware, campusController.pingBuddy);
router.post("/buddy/:id/ack", authMiddleware, campusController.ackBuddy);

module.exports = router;
