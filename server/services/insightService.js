const db = require("../config/db");
const { getExamWeekRisk } = require("./riskService");

const DEPARTMENTS = ["CSE", "ISE", "ECE", "EEE", "ME", "CIVIL", "AIML"];

const todayStamp = () => new Date().toLocaleDateString("en-CA");

const weekStartStamp = () => {
  const date = new Date();
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - diff);
  return date.toLocaleDateString("en-CA");
};

const isLateNightHour = (hour = new Date().getHours()) => hour >= 23 || hour < 5;

const getProfileBits = async (userId) => {
  const result = await db.query(
    `SELECT COALESCE(exam_week, FALSE) AS exam_week,
            department,
            buddy_email,
            COALESCE(late_night_mode, TRUE) AS late_night_mode
     FROM user_profiles
     WHERE user_id = $1`,
    [userId]
  );
  return (
    result.rows[0] || {
      exam_week: false,
      department: null,
      buddy_email: null,
      late_night_mode: true,
    }
  );
};

const getTodayFlags = async (userId) => {
  const [stress, sleep, water, mood, meditation, reminder, stretch, windDown] = await Promise.all([
    db.query(
      `SELECT level FROM stress_entries
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    ),
    db.query(
      `SELECT COALESCE(SUM(hours), 0) AS hours FROM sleep_entries
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE`,
      [userId]
    ),
    db.query(
      `SELECT COALESCE(SUM(amount), 0) AS glasses FROM water_entries
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE`,
      [userId]
    ),
    db.query(
      `SELECT mood FROM mood_entries
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    ),
    db.query(
      `SELECT COALESCE(SUM(duration_seconds), 0) AS seconds, COUNT(*)::int AS sessions
       FROM meditation_sessions
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE`,
      [userId]
    ),
    db.query(
      `SELECT COUNT(*)::int AS taken
       FROM reminder_logs
       WHERE user_id = $1 AND status = 'taken' AND DATE(logged_at) = CURRENT_DATE`,
      [userId]
    ),
    db.query(
      `SELECT COUNT(*)::int AS breaks FROM stretch_logs
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE`,
      [userId]
    ),
    db.query(
      `SELECT caffeine_cutoff, sleep_target, completed
       FROM wind_down_logs
       WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    ),
  ]);

  return {
    stressLevel: stress.rows[0] ? Number(stress.rows[0].level) : null,
    sleepHours: Number(sleep.rows[0].hours) || 0,
    waterGlasses: Number(water.rows[0].glasses) || 0,
    mood: mood.rows[0]?.mood || null,
    meditationSeconds: Number(meditation.rows[0].seconds) || 0,
    meditationSessions: meditation.rows[0].sessions || 0,
    remindersTaken: reminder.rows[0].taken || 0,
    stretchBreaks: stretch.rows[0].breaks || 0,
    windDown: windDown.rows[0] || null,
  };
};

const getTriggerInsights = async (userId) => {
  const [triggerRes, sleepStressRes, medRes] = await Promise.all([
    db.query(
      `SELECT trigger, COUNT(*)::int AS count, ROUND(AVG(level)::numeric, 1) AS avg_level
       FROM stress_entries, UNNEST(triggers) AS trigger
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '13 days'
       GROUP BY trigger
       ORDER BY count DESC, avg_level DESC
       LIMIT 5`,
      [userId]
    ),
    db.query(
      `SELECT
         ROUND(AVG(s.level) FILTER (WHERE sl.hours < 6)::numeric, 1) AS stress_after_short_sleep,
         ROUND(AVG(s.level) FILTER (WHERE sl.hours >= 7)::numeric, 1) AS stress_after_good_sleep,
         COUNT(*) FILTER (WHERE sl.hours < 6)::int AS short_sleep_days
       FROM sleep_entries sl
       JOIN stress_entries s
         ON s.user_id = sl.user_id
        AND DATE(s.created_at) = DATE(sl.created_at) + INTERVAL '1 day'
       WHERE sl.user_id = $1
         AND sl.created_at >= CURRENT_DATE - INTERVAL '13 days'`,
      [userId]
    ),
    db.query(
      `SELECT
         COUNT(*)::int AS sessions,
         ROUND(AVG(stress_before - stress_after)::numeric, 1) AS avg_drop
       FROM meditation_sessions
       WHERE user_id = $1
         AND created_at >= CURRENT_DATE - INTERVAL '13 days'
         AND stress_before IS NOT NULL
         AND stress_after IS NOT NULL`,
      [userId]
    ),
  ]);

  const insights = [];
  const topTrigger = triggerRes.rows[0];
  if (topTrigger) {
    insights.push(
      `${topTrigger.trigger} showed up ${topTrigger.count} time${topTrigger.count === 1 ? "" : "s"} in recent stress logs, with an average of ${topTrigger.avg_level}/10.`
    );
  }

  const sleepLink = sleepStressRes.rows[0];
  if (sleepLink?.short_sleep_days > 0 && sleepLink.stress_after_short_sleep) {
    insights.push(
      `After nights under 6 hours, next-day stress averaged ${sleepLink.stress_after_short_sleep}/10.`
    );
  }
  if (sleepLink?.stress_after_good_sleep && sleepLink?.stress_after_short_sleep) {
    const gap = Number(sleepLink.stress_after_short_sleep) - Number(sleepLink.stress_after_good_sleep);
    if (gap >= 1) {
      insights.push(
        `Stress was about ${gap.toFixed(1)} points lower after nights of 7 hours or more.`
      );
    }
  }

  const meditation = medRes.rows[0];
  if (meditation?.sessions > 0 && meditation.avg_drop !== null) {
    insights.push(
      `Meditation sessions changed stress by ${meditation.avg_drop} points on average across ${meditation.sessions} recent session${meditation.sessions === 1 ? "" : "s"}.`
    );
  }

  if (insights.length === 0) {
    insights.push("Log sleep, stress, and a meditation session to unlock personal patterns.");
  }

  return {
    insights,
    triggers: triggerRes.rows,
    meditation,
  };
};

const buildRecoveryPlan = (examRisk, flags) => {
  const sleepTarget = examRisk?.metrics?.avgSleep && examRisk.metrics.avgSleep < 7 ? 7.5 : 7;
  const waterTarget = 8;
  return {
    band: examRisk?.band || "Watch",
    generatedOn: todayStamp(),
    days: [
      {
        day: 1,
        title: "Settle the body",
        steps: [
          { id: "sleep-1", label: `Log at least ${sleepTarget} hours of sleep`, path: "/sleep", done: flags.sleepHours >= sleepTarget },
          { id: "water-1", label: `Drink ${waterTarget} glasses of water`, path: "/water", done: flags.waterGlasses >= waterTarget },
          { id: "stress-1", label: "Log today's stress level", path: "/stress", done: flags.stressLevel !== null },
        ],
      },
      {
        day: 2,
        title: "Lower the load",
        steps: [
          { id: "meditate-2", label: "Finish one meditation session", path: "/meditation", done: flags.meditationSessions > 0 },
          { id: "mood-2", label: "Log today's mood", path: "/mood", done: Boolean(flags.mood) },
          { id: "stretch-2", label: "Take 3 stretch breaks", path: "/fitness", done: flags.stretchBreaks >= 3 },
        ],
      },
      {
        day: 3,
        title: "Ask for support if needed",
        steps: [
          { id: "survey-3", label: "Retake the burnout survey", path: "/survey", done: false },
          { id: "remind-3", label: "Mark today's medicines as taken", path: "/reminders", done: flags.remindersTaken > 0 },
          { id: "help-3", label: "Book a clinic visit or open Emergency Help", path: "/appointments", done: false },
        ],
      },
    ],
  };
};

const refreshPlanProgress = async (userId, plan) => {
  const flags = await getTodayFlags(userId);
  const burnoutToday = await db.query(
    `SELECT 1 FROM burnout_surveys WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE LIMIT 1`,
    [userId]
  );
  const appointmentSoon = await db.query(
    `SELECT 1 FROM appointments
     WHERE user_id = $1 AND status = 'Upcoming' AND date >= CURRENT_DATE
     LIMIT 1`,
    [userId]
  );

  const nextPlan = {
    ...plan,
    days: (plan.days || []).map((day) => ({
      ...day,
      steps: (day.steps || []).map((step) => {
        if (step.id.startsWith("sleep")) return { ...step, done: flags.sleepHours >= 7 };
        if (step.id.startsWith("water")) return { ...step, done: flags.waterGlasses >= 8 };
        if (step.id.startsWith("stress")) return { ...step, done: flags.stressLevel !== null };
        if (step.id.startsWith("meditate")) return { ...step, done: flags.meditationSessions > 0 };
        if (step.id.startsWith("mood")) return { ...step, done: Boolean(flags.mood) };
        if (step.id.startsWith("stretch")) return { ...step, done: flags.stretchBreaks >= 3 };
        if (step.id.startsWith("survey")) return { ...step, done: burnoutToday.rows.length > 0 };
        if (step.id.startsWith("remind")) return { ...step, done: flags.remindersTaken > 0 };
        if (step.id.startsWith("help")) return { ...step, done: appointmentSoon.rows.length > 0 };
        return step;
      }),
    })),
  };

  return nextPlan;
};

const getOrCreateRecoveryPlan = async (userId, examRisk) => {
  if (!examRisk) return null;
  if (!["Watch", "Needs support"].includes(examRisk.band) && !examRisk.examWeek) {
    return null;
  }

  const existing = await db.query(
    `SELECT id, band, plan, started_on
     FROM recovery_plans
     WHERE user_id = $1 AND started_on >= CURRENT_DATE - INTERVAL '2 days'
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );

  const flags = await getTodayFlags(userId);
  let row = existing.rows[0];

  if (!row) {
    const plan = buildRecoveryPlan(examRisk, flags);
    const inserted = await db.query(
      `INSERT INTO recovery_plans (user_id, band, plan)
       VALUES ($1, $2, $3)
       RETURNING id, band, plan, started_on`,
      [userId, examRisk.band, plan]
    );
    row = inserted.rows[0];
  }

  const plan = await refreshPlanProgress(userId, row.plan);
  await db.query(`UPDATE recovery_plans SET plan = $1 WHERE id = $2`, [plan, row.id]);

  const totalSteps = plan.days.reduce((sum, day) => sum + day.steps.length, 0);
  const doneSteps = plan.days.reduce(
    (sum, day) => sum + day.steps.filter((step) => step.done).length,
    0
  );

  return {
    id: row.id,
    band: row.band,
    startedOn: row.started_on,
    progress: totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0,
    ...plan,
  };
};

const getWindDownStatus = async (userId) => {
  const [profile, flags, examRisk] = await Promise.all([
    getProfileBits(userId),
    getTodayFlags(userId),
    getExamWeekRisk(userId),
  ]);

  const hour = new Date().getHours();
  const evening = hour >= 18 || hour < 5;
  const visible = Boolean(profile.exam_week);

  return {
    visible,
    examWeek: Boolean(profile.exam_week),
    evening,
    stressLogged: flags.stressLevel !== null,
    stressLevel: flags.stressLevel,
    meditationDone: flags.meditationSessions > 0,
    caffeineCutoff: Boolean(flags.windDown?.caffeine_cutoff),
    sleepTarget: flags.windDown?.sleep_target ? Number(flags.windDown.sleep_target) : 7.5,
    completed: Boolean(flags.windDown?.completed),
    band: examRisk.band,
  };
};

const saveWindDown = async (userId, { caffeine_cutoff, sleep_target, completed }) => {
  const target = Number(sleep_target);
  const sleepTarget = Number.isFinite(target) ? Math.min(12, Math.max(4, target)) : 7.5;
  const result = await db.query(
    `INSERT INTO wind_down_logs (user_id, caffeine_cutoff, sleep_target, completed)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, Boolean(caffeine_cutoff), sleepTarget, Boolean(completed)]
  );
  return result.rows[0];
};

const getCounselorSummary = async (userId) => {
  const [examRisk, insights, flags, profile, meds, moods, burnout] = await Promise.all([
    getExamWeekRisk(userId),
    getTriggerInsights(userId),
    getTodayFlags(userId),
    getProfileBits(userId),
    db.query(
      `SELECT COUNT(*) FILTER (WHERE status = 'taken')::int AS taken,
              COUNT(*)::int AS logs
       FROM reminder_logs
       WHERE user_id = $1 AND logged_at >= CURRENT_DATE - INTERVAL '6 days'`,
      [userId]
    ),
    db.query(
      `SELECT mood, COUNT(*)::int AS count
       FROM mood_entries
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '6 days'
       GROUP BY mood
       ORDER BY count DESC`,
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
  ]);

  return {
    generatedAt: new Date().toISOString(),
    department: profile.department,
    examWeek: Boolean(profile.exam_week),
    band: examRisk.band,
    reasons: examRisk.reasons,
    metrics: examRisk.metrics,
    moods: moods.rows,
    burnout: burnout.rows[0] ? Number(burnout.rows[0].percentage) : null,
    medicine: meds.rows[0],
    today: flags,
    insights: insights.insights,
  };
};

const getFitnessSnapshot = async (userId) => {
  const flags = await getTodayFlags(userId);
  const membership = await db.query(
    `SELECT joined_at FROM challenge_memberships WHERE user_id = $1`,
    [userId]
  );

  const challenges = [
    { title: "Sleep Goal", current: Number(flags.sleepHours.toFixed(1)), target: 8, unit: "hrs", symbol: "😴", color: "#8B5CF6" },
    { title: "Water Goal", current: Number((flags.waterGlasses * 0.25).toFixed(2)), target: 2, unit: "L", symbol: "💧", color: "#06B6D4" },
    { title: "Meditation", current: Math.round(flags.meditationSeconds / 60), target: 15, unit: "minutes", symbol: "🧘", color: "#7C3AED" },
    { title: "Stretch Break", current: flags.stretchBreaks, target: 5, unit: "breaks", symbol: "🏃", color: "#10B981" },
  ];

  const overallProgress = Math.round(
    challenges.reduce((sum, item) => sum + Math.min((item.current / item.target) * 100, 100), 0) /
      challenges.length
  );

  const leaderboardRes = await db.query(
    `WITH members AS (
       SELECT u.id, COALESCE(p.department, 'Undeclared') AS department
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       JOIN challenge_memberships c ON c.user_id = u.id
     ),
     weekly AS (
       SELECT m.department,
              m.id AS user_id,
              (
                LEAST(COALESCE((SELECT SUM(hours) FROM sleep_entries s WHERE s.user_id = m.id AND s.created_at >= CURRENT_DATE - INTERVAL '6 days'), 0) / 8.0, 7) * 10
                + LEAST(COALESCE((SELECT SUM(amount) FROM water_entries w WHERE w.user_id = m.id AND w.created_at >= CURRENT_DATE - INTERVAL '6 days'), 0) / 8.0, 7) * 10
                + LEAST(COALESCE((SELECT SUM(duration_seconds) FROM meditation_sessions md WHERE md.user_id = m.id AND md.created_at >= CURRENT_DATE - INTERVAL '6 days'), 0) / 900.0, 7) * 10
                + LEAST(COALESCE((SELECT COUNT(*) FROM stretch_logs st WHERE st.user_id = m.id AND st.created_at >= CURRENT_DATE - INTERVAL '6 days'), 0) / 5.0, 7) * 10
              ) AS points
       FROM members m
     )
     SELECT department,
            ROUND(AVG(points)::numeric, 0) AS points,
            COUNT(*)::int AS members
     FROM weekly
     GROUP BY department
     ORDER BY points DESC, department ASC`
  );

  return {
    joined: membership.rows.length > 0,
    challenges,
    overallProgress,
    stretchBreaks: flags.stretchBreaks,
    leaderboard: leaderboardRes.rows.map((row, index) => ({
      rank: index + 1,
      department: row.department,
      points: Number(row.points) || 0,
      members: row.members,
    })),
  };
};

const getRpgQuests = async (userId) => {
  const flags = await getTodayFlags(userId);
  const quests = [
    { id: "water", label: "Log 8 glasses of water", done: flags.waterGlasses >= 8, path: "/water" },
    { id: "mood", label: "Log today's mood", done: Boolean(flags.mood), path: "/mood" },
    { id: "sleep", label: "Log last night's sleep", done: flags.sleepHours > 0, path: "/sleep" },
    { id: "meditation", label: "Finish a meditation session", done: flags.meditationSessions > 0, path: "/meditation" },
    { id: "medicine", label: "Mark a medicine as taken", done: flags.remindersTaken > 0, path: "/reminders" },
  ];
  return {
    quests,
    completed: quests.filter((quest) => quest.done).length,
    total: quests.length,
  };
};

const getBatchPulse = async (userId) => {
  const profile = await getProfileBits(userId);
  const weekStart = weekStartStamp();
  const mine = await db.query(
    `SELECT mood, department FROM batch_checkins WHERE user_id = $1 AND week_start = $2`,
    [userId, weekStart]
  );

  const pulse = await db.query(
    `SELECT department, mood, COUNT(*)::int AS count
     FROM batch_checkins
     WHERE week_start = $1
     GROUP BY department, mood
     ORDER BY department, count DESC`,
    [weekStart]
  );

  const departments = {};
  pulse.rows.forEach((row) => {
    if (!departments[row.department]) {
      departments[row.department] = { department: row.department, total: 0, moods: {} };
    }
    departments[row.department].moods[row.mood] = row.count;
    departments[row.department].total += row.count;
  });

  return {
    weekStart,
    department: profile.department,
    myCheckin: mine.rows[0] || null,
    departments: Object.values(departments),
  };
};

const saveBatchCheckin = async (userId, mood) => {
  const profile = await getProfileBits(userId);
  if (!profile.department) {
    const error = new Error("Set your department in Profile before joining the batch pulse.");
    error.status = 400;
    throw error;
  }

  const weekStart = weekStartStamp();
  await db.query(
    `INSERT INTO batch_checkins (user_id, department, mood, week_start)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, week_start)
     DO UPDATE SET mood = EXCLUDED.mood, department = EXCLUDED.department, created_at = CURRENT_TIMESTAMP`,
    [userId, profile.department, mood, weekStart]
  );
  return getBatchPulse(userId);
};

const getBuddyState = async (userId, email) => {
  const profile = await getProfileBits(userId);
  const incoming = await db.query(
    `SELECT a.id, a.reason, a.message, a.status, a.created_at, u.full_name
     FROM buddy_alerts a
     JOIN users u ON u.id = a.from_user_id
     WHERE LOWER(a.to_email) = LOWER($1) AND a.status = 'open'
     ORDER BY a.created_at DESC
     LIMIT 10`,
    [email]
  );
  const outgoing = await db.query(
    `SELECT id, to_email, reason, message, status, created_at
     FROM buddy_alerts
     WHERE from_user_id = $1
     ORDER BY created_at DESC
     LIMIT 5`,
    [userId]
  );

  return {
    buddyEmail: profile.buddy_email,
    incoming: incoming.rows,
    outgoing: outgoing.rows,
  };
};

const saveBuddyEmail = async (userId, buddyEmail) => {
  await db.query(
    `INSERT INTO user_profiles (user_id, buddy_email, updated_at)
     VALUES ($1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id)
     DO UPDATE SET buddy_email = EXCLUDED.buddy_email, updated_at = CURRENT_TIMESTAMP`,
    [userId, buddyEmail]
  );
};

const createBuddyAlert = async (userId, email, reason, message) => {
  const profile = await getProfileBits(userId);
  const toEmail = (profile.buddy_email || "").trim();
  if (!toEmail) {
    const error = new Error("Add a trusted buddy email in Profile first.");
    error.status = 400;
    throw error;
  }

  const result = await db.query(
    `INSERT INTO buddy_alerts (from_user_id, to_email, reason, message)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, toEmail, reason, message]
  );
  return result.rows[0];
};

const getCampusOverview = async (userId, email) => {
  const examRisk = await getExamWeekRisk(userId);
  const profile = await getProfileBits(userId);
  const [windDown, recoveryPlan, insights, buddy, flags] = await Promise.all([
    getWindDownStatus(userId),
    getOrCreateRecoveryPlan(userId, examRisk),
    getTriggerInsights(userId),
    getBuddyState(userId, email),
    getTodayFlags(userId),
  ]);

  const hour = new Date().getHours();
  const lateNight = Boolean(profile.late_night_mode) && isLateNightHour(hour);

  return {
    examRisk,
    windDown,
    recoveryPlan,
    insights: insights.insights,
    buddy,
    lateNight: {
      active: lateNight,
      enabled: Boolean(profile.late_night_mode),
      sleepLogged: flags.sleepHours > 0,
      waterGlasses: flags.waterGlasses,
      nextReminderHint: "Keep tonight light: water cutoff, stretch, then sleep.",
    },
    profile,
  };
};

module.exports = {
  DEPARTMENTS,
  getCampusOverview,
  getWindDownStatus,
  saveWindDown,
  getOrCreateRecoveryPlan,
  getTriggerInsights,
  getCounselorSummary,
  getFitnessSnapshot,
  getRpgQuests,
  getBatchPulse,
  saveBatchCheckin,
  getBuddyState,
  saveBuddyEmail,
  createBuddyAlert,
  getTodayFlags,
};
