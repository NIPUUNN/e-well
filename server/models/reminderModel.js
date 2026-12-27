const db = require("../config/db");

const getRemindersByUser = async (userId) => {
  const result = await db.query(
    `SELECT r.*,
            (
              SELECT status FROM reminder_logs
              WHERE reminder_id = r.id AND DATE(logged_at) = CURRENT_DATE
              ORDER BY logged_at DESC
              LIMIT 1
            ) AS today_status
     FROM reminders r
     WHERE r.user_id = $1
     ORDER BY r.remind_time ASC, r.id ASC
     LIMIT 50`,
    [userId]
  );
  return result.rows;
};

const createReminder = async (userId, data) => {
  const result = await db.query(
    `INSERT INTO reminders (user_id, title, medicine_name, dosage, remind_time, repeat_daily, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      userId,
      data.title,
      data.medicine_name || null,
      data.dosage || null,
      data.remind_time,
      data.repeat_daily !== false,
      data.notes || "",
    ]
  );
  return result.rows[0];
};

const deleteReminder = async (id, userId) => {
  const result = await db.query(
    `DELETE FROM reminders WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, userId]
  );
  return result.rows[0];
};

const logReminder = async (reminderId, userId, status) => {
  const reminder = await db.query(
    `SELECT * FROM reminders WHERE id = $1 AND user_id = $2`,
    [reminderId, userId]
  );
  if (!reminder.rows[0]) return null;

  const result = await db.query(
    `INSERT INTO reminder_logs (reminder_id, user_id, status)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [reminderId, userId, status]
  );
  return result.rows[0];
};

module.exports = {
  getRemindersByUser,
  createReminder,
  deleteReminder,
  logReminder,
};
