const meditationModel = require("../models/meditationModel");
const stressModel = require("../models/stressModel");

const toLevel = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const level = Number(value);
  return Number.isInteger(level) && level >= 1 && level <= 10 ? level : NaN;
};

const saveSession = async (req, res) => {
  try {
    const duration = Number(req.body.duration_seconds);
    const stressBefore = toLevel(req.body.stress_before);
    const stressAfter = toLevel(req.body.stress_after);

    if (!Number.isInteger(duration) || duration < 10 || duration > 3600) {
      return res.status(400).json({ success: false, message: "Session length must be between 10 and 3600 seconds." });
    }
    if (Number.isNaN(stressBefore) || Number.isNaN(stressAfter)) {
      return res.status(400).json({ success: false, message: "Stress scores must be whole numbers from 1 to 10." });
    }

    const session = await meditationModel.createSession(
      req.user.id,
      duration,
      stressBefore,
      stressAfter
    );

    if (stressAfter !== null) {
      await stressModel.createStressEntry(req.user.id, stressAfter, ["Health"]);
    }

    res.status(201).json({ success: true, session });
  } catch (error) {
    console.error("Save meditation error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save meditation session." });
  }
};

const getSessions = async (req, res) => {
  try {
    const sessions = await meditationModel.getSessionsByUser(req.user.id);
    res.json({ success: true, sessions });
  } catch (error) {
    console.error("Get meditation error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load meditation sessions." });
  }
};

module.exports = {
  saveSession,
  getSessions,
};
