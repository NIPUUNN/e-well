const { createWaterEntry, getWaterHistoryByUser } = require("../models/waterModel");

const logWater = async (req, res) => {
  const amount = Number(req.body.amount);
  const user_id = req.user.id;

  if (!Number.isInteger(amount) || amount < 1 || amount > 20) {
    return res.status(400).json({
      success: false,
      message: "Water amount must be a whole number of glasses between 1 and 20",
    });
  }

  try {
    const newEntry = await createWaterEntry(user_id, amount);
    res.status(201).json({ success: true, waterEntry: newEntry });
  } catch (error) {
    console.error("Error in logWater controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getWaterHistory = async (req, res) => {
  const user_id = req.user.id;

  try {
    const history = await getWaterHistoryByUser(user_id);
    res.status(200).json({ success: true, waterHistory: history });
  } catch (error) {
    console.error("Error in getWaterHistory controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  logWater,
  getWaterHistory,
};
