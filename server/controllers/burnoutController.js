const db = require("../config/db");

const saveSurvey = async (req, res) => {
  try {
    const answers = req.body.answers;
    if (!Array.isArray(answers) || answers.length !== 5 || answers.some((value) => !Number.isInteger(value) || value < 1 || value > 5)) {
      return res.status(400).json({ success: false, message: "Please answer all 5 survey questions." });
    }

    const score = answers.reduce((sum, value) => sum + value, 0);
    const percentage = Number(((score / 25) * 100).toFixed(1));

    const result = await db.query(
      `INSERT INTO burnout_surveys (user_id, score, percentage, answers)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, score, percentage, answers]
    );

    res.status(201).json({ success: true, survey: result.rows[0] });
  } catch (error) {
    console.error("Save burnout error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save burnout survey." });
  }
};

const getLatestSurvey = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM burnout_surveys
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.user.id]
    );
    res.json({ success: true, survey: result.rows[0] || null });
  } catch (error) {
    console.error("Get burnout error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load burnout survey." });
  }
};

module.exports = {
  saveSurvey,
  getLatestSurvey,
};
