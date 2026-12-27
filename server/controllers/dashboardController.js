const db = require("../config/db");
const { getRecentData } = require("../models/rpgModel");
const { getExamWeekRisk } = require("../services/riskService");
const { getTriggerInsights, getCounselorSummary } = require("../services/insightService");

const weekdayLabel = (dateValue) =>
  new Date(dateValue).toLocaleDateString("en-US", { weekday: "short" });

const lastSevenDays = () => {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);
    days.push(date);
  }
  return days;
};

const dateKey = (value) => {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDashboardStats = async (req, res) => {
  const user_id = req.user.id;

  try {
    const recentData = await getRecentData(user_id);
    const examRisk = await getExamWeekRisk(user_id);
    const stressToday = await db.query(
      `SELECT level FROM stress_entries
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE
       ORDER BY created_at DESC LIMIT 1`,
      [user_id]
    );

    const appointmentRes = await db.query(
      `SELECT id, doctor_name, date, time, notes, status
       FROM appointments
       WHERE user_id = $1 AND status = 'Upcoming' AND date >= CURRENT_DATE
       ORDER BY date ASC, time ASC
       LIMIT 1`,
      [user_id]
    );

    const activityRes = await db.query(
      `
      SELECT * FROM (
        SELECT 'mood' AS type, mood AS detail, created_at FROM mood_entries WHERE user_id = $1
        UNION ALL
        SELECT 'water' AS type, amount::text AS detail, created_at FROM water_entries WHERE user_id = $1
        UNION ALL
        SELECT 'sleep' AS type, hours::text || ' hrs' AS detail, created_at FROM sleep_entries WHERE user_id = $1
        UNION ALL
        SELECT 'stress' AS type, 'Level ' || level::text AS detail, created_at FROM stress_entries WHERE user_id = $1
        UNION ALL
        SELECT 'appointment' AS type, doctor_name AS detail, created_at FROM appointments WHERE user_id = $1
      ) activity
      ORDER BY created_at DESC
      LIMIT 6
      `,
      [user_id]
    );

    const sleepWeek = await db.query(
      `SELECT DATE(created_at) AS day, COALESCE(SUM(hours), 0) AS hours
       FROM sleep_entries
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'
       GROUP BY DATE(created_at)`,
      [user_id]
    );

    const sleepByDay = Object.fromEntries(
      sleepWeek.rows.map((row) => [dateKey(row.day), Number(row.hours)])
    );

    const weeklyHealth = lastSevenDays().map((day) => {
      const key = dateKey(day);
      const hours = sleepByDay[key] || 0;
      return {
        day: weekdayLabel(day),
        health: hours ? Math.min(100, Math.round((hours / 8) * 100)) : 0,
        hours,
      };
    });

    res.status(200).json({
      success: true,
      stats: {
        sleep: recentData.sleepHours,
        water: (recentData.waterGlasses * 0.25).toFixed(1),
        waterGlasses: recentData.waterGlasses,
        mood: recentData.mood || "Not Logged",
        stress: stressToday.rows[0] ? Number(stressToday.rows[0].level) : null,
        heartRate: null,
      },
      upcomingAppointment: appointmentRes.rows[0] || null,
      recentActivity: activityRes.rows,
      weeklyHealth,
      examRisk,
    });
  } catch (error) {
    console.error("Error in getDashboardStats:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getReports = async (req, res) => {
  const user_id = req.user.id;

  try {
    const [sleepRes, waterRes, moodRes, stressRes, insights, counselorSummary] = await Promise.all([
      db.query(
        `SELECT DATE(created_at) AS day, COALESCE(SUM(hours), 0) AS hours
         FROM sleep_entries
         WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'
         GROUP BY DATE(created_at)`,
        [user_id]
      ),
      db.query(
        `SELECT DATE(created_at) AS day, COALESCE(SUM(amount), 0) AS glasses
         FROM water_entries
         WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'
         GROUP BY DATE(created_at)`,
        [user_id]
      ),
      db.query(
        `SELECT COUNT(*)::int AS count
         FROM mood_entries
         WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'`,
        [user_id]
      ),
      db.query(
        `SELECT COALESCE(AVG(level), 0) AS avg_level
         FROM stress_entries
         WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'`,
        [user_id]
      ),
      getTriggerInsights(user_id),
      getCounselorSummary(user_id),
    ]);

    const sleepByDay = Object.fromEntries(
      sleepRes.rows.map((row) => [dateKey(row.day), Number(row.hours)])
    );
    const waterByDay = Object.fromEntries(
      waterRes.rows.map((row) => [dateKey(row.day), Number(row.glasses)])
    );

    const days = lastSevenDays();
    const sleepData = days.map((day) => ({
      name: weekdayLabel(day),
      hours: sleepByDay[dateKey(day)] || 0,
    }));
    const waterData = days.map((day) => ({
      name: weekdayLabel(day),
      glasses: waterByDay[dateKey(day)] || 0,
    }));

    const sleepDays = sleepData.filter((item) => item.hours > 0);
    const waterDays = waterData.filter((item) => item.glasses > 0);
    const avgSleep = sleepDays.length
      ? (sleepDays.reduce((sum, item) => sum + item.hours, 0) / sleepDays.length).toFixed(1)
      : "0.0";
    const avgGlasses = waterDays.length
      ? (waterDays.reduce((sum, item) => sum + item.glasses, 0) / waterDays.length).toFixed(1)
      : "0.0";
    const goalDays = days.filter((day) => {
      const key = dateKey(day);
      return (sleepByDay[key] || 0) >= 7 && (waterByDay[key] || 0) >= 8;
    }).length;

    res.status(200).json({
      success: true,
      reports: {
        sleepData,
        waterData,
        avgSleep,
        avgGlasses,
        moodLogs: moodRes.rows[0].count,
        avgStress: Number(stressRes.rows[0].avg_level).toFixed(1),
        goalCompletion: Math.round((goalDays / 7) * 100),
        insights: insights.insights,
        counselorSummary,
      },
    });
  } catch (error) {
    console.error("Error in getReports:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const setExamWeek = async (req, res) => {
  const user_id = req.user.id;
  const examWeek = Boolean(req.body.exam_week);

  try {
    await db.query(
      `INSERT INTO user_profiles (user_id, exam_week, updated_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id)
       DO UPDATE SET exam_week = EXCLUDED.exam_week, updated_at = CURRENT_TIMESTAMP`,
      [user_id, examWeek]
    );

    const examRisk = await getExamWeekRisk(user_id);
    res.status(200).json({ success: true, examRisk });
  } catch (error) {
    console.error("Error in setExamWeek:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getDashboardStats,
  getReports,
  setExamWeek,
};
