const insightService = require("../services/insightService");
const db = require("../config/db");

const allowedMoods = ["Happy", "Good", "Neutral", "Sad", "Stressed"];

const getOverview = async (req, res) => {
  try {
    const overview = await insightService.getCampusOverview(req.user.id, req.user.email);
    res.json({ success: true, overview });
  } catch (error) {
    console.error("Campus overview error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load campus wellness overview." });
  }
};

const saveWindDown = async (req, res) => {
  try {
    const log = await insightService.saveWindDown(req.user.id, req.body || {});
    const windDown = await insightService.getWindDownStatus(req.user.id);
    res.status(201).json({ success: true, log, windDown });
  } catch (error) {
    console.error("Wind-down save error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save wind-down progress." });
  }
};

const getInsights = async (req, res) => {
  try {
    const insights = await insightService.getTriggerInsights(req.user.id);
    res.json({ success: true, ...insights });
  } catch (error) {
    console.error("Insights error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load wellness insights." });
  }
};

const getCounselorSummary = async (req, res) => {
  try {
    const summary = await insightService.getCounselorSummary(req.user.id);
    res.json({ success: true, summary });
  } catch (error) {
    console.error("Counselor summary error:", error.message);
    res.status(500).json({ success: false, message: "Unable to build counselor summary." });
  }
};

const getFitness = async (req, res) => {
  try {
    const fitness = await insightService.getFitnessSnapshot(req.user.id);
    res.json({ success: true, fitness });
  } catch (error) {
    console.error("Fitness snapshot error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load fitness challenge." });
  }
};

const joinFitness = async (req, res) => {
  try {
    await db.query(
      `INSERT INTO challenge_memberships (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [req.user.id]
    );
    const fitness = await insightService.getFitnessSnapshot(req.user.id);
    res.json({ success: true, fitness });
  } catch (error) {
    console.error("Join fitness error:", error.message);
    res.status(500).json({ success: false, message: "Unable to join the challenge." });
  }
};

const logStretch = async (req, res) => {
  try {
    await db.query(`INSERT INTO stretch_logs (user_id) VALUES ($1)`, [req.user.id]);
    const fitness = await insightService.getFitnessSnapshot(req.user.id);
    res.status(201).json({ success: true, fitness });
  } catch (error) {
    console.error("Stretch log error:", error.message);
    res.status(500).json({ success: false, message: "Unable to log a stretch break." });
  }
};

const getPulse = async (req, res) => {
  try {
    const pulse = await insightService.getBatchPulse(req.user.id);
    res.json({ success: true, pulse });
  } catch (error) {
    console.error("Batch pulse error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load batch pulse." });
  }
};

const savePulse = async (req, res) => {
  try {
    const mood = req.body.mood;
    if (!allowedMoods.includes(mood)) {
      return res.status(400).json({ success: false, message: "Please choose a valid mood." });
    }
    const pulse = await insightService.saveBatchCheckin(req.user.id, mood);
    res.json({ success: true, pulse });
  } catch (error) {
    console.error("Batch check-in error:", error.message);
    res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "Unable to save batch check-in.",
    });
  }
};

const getBuddy = async (req, res) => {
  try {
    const buddy = await insightService.getBuddyState(req.user.id, req.user.email);
    res.json({ success: true, buddy });
  } catch (error) {
    console.error("Buddy load error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load buddy check-ins." });
  }
};

const saveBuddy = async (req, res) => {
  try {
    const buddyEmail = String(req.body.buddy_email || "").trim().toLowerCase();
    if (buddyEmail && !buddyEmail.includes("@")) {
      return res.status(400).json({ success: false, message: "Enter a valid buddy email." });
    }
    if (buddyEmail && buddyEmail === String(req.user.email || "").toLowerCase()) {
      return res.status(400).json({ success: false, message: "Choose someone other than yourself." });
    }
    await insightService.saveBuddyEmail(req.user.id, buddyEmail || null);
    const buddy = await insightService.getBuddyState(req.user.id, req.user.email);
    res.json({ success: true, buddy });
  } catch (error) {
    console.error("Buddy save error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save buddy email." });
  }
};

const pingBuddy = async (req, res) => {
  try {
    const reason = String(req.body.reason || "check-in").slice(0, 100);
    const message =
      String(req.body.message || "").trim() ||
      "Can you check on me today? E-WELL flagged that I could use a little support.";
    const alert = await insightService.createBuddyAlert(req.user.id, req.user.email, reason, message);
    res.status(201).json({ success: true, alert });
  } catch (error) {
    console.error("Buddy ping error:", error.message);
    res.status(error.status || 500).json({
      success: false,
      message: error.status ? error.message : "Unable to send buddy check-in.",
    });
  }
};

const ackBuddy = async (req, res) => {
  try {
    const result = await db.query(
      `UPDATE buddy_alerts
       SET status = 'acked'
       WHERE id = $1 AND LOWER(to_email) = LOWER($2)
       RETURNING *`,
      [req.params.id, req.user.email]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: "Check-in not found." });
    }
    res.json({ success: true, alert: result.rows[0] });
  } catch (error) {
    console.error("Buddy ack error:", error.message);
    res.status(500).json({ success: false, message: "Unable to update check-in." });
  }
};

module.exports = {
  getOverview,
  saveWindDown,
  getInsights,
  getCounselorSummary,
  getFitness,
  joinFitness,
  logStretch,
  getPulse,
  savePulse,
  getBuddy,
  saveBuddy,
  pingBuddy,
  ackBuddy,
};
