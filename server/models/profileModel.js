const db = require("../config/db");

const getProfileByUserId = async (user_id) => {
  const result = await db.query(
    `
    SELECT u.full_name, u.email, p.age, p.height, p.weight, p.fitness_goals,
           COALESCE(p.exam_week, FALSE) AS exam_week,
           p.department, p.buddy_email,
           COALESCE(p.late_night_mode, TRUE) AS late_night_mode
    FROM users u
    LEFT JOIN user_profiles p ON u.id = p.user_id
    WHERE u.id = $1;
    `,
    [user_id]
  );
  return result.rows[0];
};

const upsertProfile = async (user_id, age, height, weight, fitness_goals, department, buddy_email, late_night_mode) => {
  const result = await db.query(
    `
    INSERT INTO user_profiles (user_id, age, height, weight, fitness_goals, department, buddy_email, late_night_mode, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
    ON CONFLICT (user_id)
    DO UPDATE SET 
      age = EXCLUDED.age,
      height = EXCLUDED.height,
      weight = EXCLUDED.weight,
      fitness_goals = EXCLUDED.fitness_goals,
      department = EXCLUDED.department,
      buddy_email = EXCLUDED.buddy_email,
      late_night_mode = EXCLUDED.late_night_mode,
      updated_at = CURRENT_TIMESTAMP
    RETURNING *;
    `,
    [user_id, age, height, weight, fitness_goals, department, buddy_email, late_night_mode]
  );
  return result.rows[0];
};

module.exports = {
  getProfileByUserId,
  upsertProfile,
};
