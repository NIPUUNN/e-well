const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { saveSurvey, getLatestSurvey } = require("../controllers/burnoutController");

router.get("/latest", authMiddleware, getLatestSurvey);
router.post("/", authMiddleware, saveSurvey);

module.exports = router;
