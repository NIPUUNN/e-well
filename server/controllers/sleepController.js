const { createSleepEntry, getSleepHistoryByUser } = require("../models/sleepModel");

const allowedQualities = ["Poor", "Fair", "Good", "Excellent"];

const logSleep = async (req, res) => {
  const hours = Number(req.body.hours);
  const quality = req.body.quality;
  const user_id = req.user.id;

  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
    return res.status(400).json({
      success: false,
      message: "Sleep hours must be greater than 0 and at most 24",
    });
  }

  if (!allowedQualities.includes(quality)) {
    return res.status(400).json({
      success: false,
      message: "Please choose a valid sleep quality",
    });
  }

  try {
    const newEntry = await createSleepEntry(user_id, hours, quality);
    res.status(201).json({ success: true, sleepEntry: newEntry });
  } catch (error) {
    console.error("Error in logSleep controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getSleepHistory = async (req, res) => {
  const user_id = req.user.id;

  try {
    const history = await getSleepHistoryByUser(user_id);
    res.status(200).json({ success: true, sleepHistory: history });
  } catch (error) {
    console.error("Error in getSleepHistory controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  logSleep,
  getSleepHistory,
};
