const db = require("../config/db");

const getExamWeekRisk = async (userId) => {
  const [sleepRes, stressRes, moodRes, burnoutRes, profileRes] = await Promise.all([
    db.query(
      `SELECT COALESCE(AVG(hours), 0) AS avg_sleep,
              COUNT(*)::int AS sleep_logs
       FROM sleep_entries
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'`,
      [userId]
    ),
    db.query(
      `SELECT COALESCE(AVG(level), 0) AS avg_stress,
              COUNT(*) FILTER (WHERE level >= 7)::int AS high_stress_days,
              COUNT(*)::int AS stress_logs
       FROM stress_entries
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'`,
      [userId]
    ),
    db.query(
      `SELECT COUNT(*) FILTER (WHERE mood IN ('Sad', 'Stressed'))::int AS low_moods,
              COUNT(*)::int AS mood_logs
       FROM mood_entries
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'`,
      [userId]
    ),
    db.query(
      `SELECT percentage, created_at
       FROM burnout_surveys
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId]
    ),
    db.query(
      `SELECT COALESCE(exam_week, FALSE) AS exam_week
       FROM user_profiles
       WHERE user_id = $1`,
      [userId]
    ),
  ]);

  const avgSleep = Number(sleepRes.rows[0].avg_sleep);
  const sleepLogs = sleepRes.rows[0].sleep_logs;
  const avgStress = Number(stressRes.rows[0].avg_stress);
  const highStressDays = stressRes.rows[0].high_stress_days;
  const stressLogs = stressRes.rows[0].stress_logs;
  const lowMoods = moodRes.rows[0].low_moods;
  const moodLogs = moodRes.rows[0].mood_logs;
  const burnout = burnoutRes.rows[0] ? Number(burnoutRes.rows[0].percentage) : null;
  const examWeek = Boolean(profileRes.rows[0]?.exam_week);

  let score = 0;
  const reasons = [];

  if (sleepLogs > 0 && avgSleep < 6) {
    score += 2;
    reasons.push(`Average sleep is ${avgSleep.toFixed(1)} hours this week.`);
  } else if (sleepLogs > 0 && avgSleep < 7) {
    score += 1;
    reasons.push(`Average sleep is ${avgSleep.toFixed(1)} hours, below the 7 hour target.`);
  }

  if (stressLogs > 0 && avgStress >= 7) {
    score += 2;
    reasons.push(`Average stress is ${avgStress.toFixed(1)}/10.`);
  } else if (stressLogs > 0 && avgStress >= 5) {
    score += 1;
    reasons.push(`Average stress is ${avgStress.toFixed(1)}/10.`);
  }

  if (highStressDays >= 3) {
    score += 2;
    reasons.push(`Stress stayed high on ${highStressDays} recent logs.`);
  }

  if (lowMoods >= 3) {
    score += 1;
    reasons.push(`Low mood was logged ${lowMoods} times this week.`);
  }

  if (burnout !== null && burnout >= 70) {
    score += 2;
    reasons.push(`Latest burnout survey is ${Math.round(burnout)}%.`);
  } else if (burnout !== null && burnout >= 40) {
    score += 1;
    reasons.push(`Latest burnout survey is ${Math.round(burnout)}%.`);
  }

  if (examWeek) {
    score += 1;
    reasons.push("Exam week mode is on.");
  }

  const totalLogs = sleepLogs + stressLogs + moodLogs + (burnout !== null ? 1 : 0);
  let band = "Stable";
  if (totalLogs === 0) band = "Not enough data";
  else if (score >= 6) band = "Needs support";
  else if (score >= 3) band = "Watch";

  if (reasons.length === 0 && totalLogs > 0) {
    reasons.push("Recent sleep, stress, and mood look steady.");
  }

  return {
    band,
    score,
    examWeek,
    reasons,
    metrics: {
      avgSleep: sleepLogs ? Number(avgSleep.toFixed(1)) : null,
      avgStress: stressLogs ? Number(avgStress.toFixed(1)) : null,
      highStressDays,
      lowMoods,
      burnout,
    },
  };
};

module.exports = { getExamWeekRisk };
