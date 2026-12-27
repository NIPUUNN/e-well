const db = require("../config/db");

const createSession = async (userId, durationSeconds, stressBefore, stressAfter) => {
  const result = await db.query(
    `INSERT INTO meditation_sessions (user_id, duration_seconds, stress_before, stress_after)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, durationSeconds, stressBefore, stressAfter]
  );
  return result.rows[0];
};

const getSessionsByUser = async (userId) => {
  const result = await db.query(
    `SELECT * FROM meditation_sessions
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 10`,
    [userId]
  );
  return result.rows;
};

module.exports = {
  createSession,
  getSessionsByUser,
};
