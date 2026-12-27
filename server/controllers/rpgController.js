const { getStatsByUserId, updateStats, getRecentData } = require("../models/rpgModel");
const { getRpgQuests } = require("../services/insightService");

const todayStamp = () => new Date().toLocaleDateString("en-CA");

const toDateStamp = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleDateString("en-CA");
};

const calculateStats = (currentStats, recentData, quests) => {
  let { level, xp, hp, mp, last_xp_date } = currentStats;

  const calculatedHp = Math.min(100, Math.floor((recentData.sleepHours / 8) * 100));
  const calculatedMp = Math.min(100, Math.floor((recentData.waterGlasses / 8) * 100));

  const newHp = calculatedHp > 0 ? calculatedHp : hp;
  const newMp = calculatedMp > 0 ? calculatedMp : mp;

  const alreadyAwardedToday = toDateStamp(last_xp_date) === todayStamp();

  let newXp = xp;
  let newLevel = level;
  let nextXpDate = last_xp_date;

  if (!alreadyAwardedToday) {
    if (calculatedHp > 0) newXp += 10;
    if (calculatedMp > 0) newXp += 10;
    if (recentData.mood === "Happy") newXp += 20;
    if (recentData.mood === "Good" || recentData.mood === "Neutral") newXp += 10;
    if (quests?.completed === quests?.total && quests?.total > 0) newXp += 25;

    while (newXp >= newLevel * 100) {
      newXp -= newLevel * 100;
      newLevel++;
    }

    if (calculatedHp > 0 || calculatedMp > 0 || recentData.mood) {
      nextXpDate = todayStamp();
    }
  }

  return {
    level: newLevel,
    xp: newXp,
    hp: newHp,
    mp: newMp,
    lastXpDate: nextXpDate,
  };
};

const getStats = async (req, res) => {
  const user_id = req.user.id;

  try {
    const currentStats = await getStatsByUserId(user_id);
    const recentData = await getRecentData(user_id);
    const quests = await getRpgQuests(user_id);
    const { level, xp, hp, mp, lastXpDate } = calculateStats(currentStats, recentData, quests);
    const updatedStats = await updateStats(user_id, level, xp, hp, mp, lastXpDate);

    res.status(200).json({ success: true, stats: updatedStats, recentData, quests });
  } catch (error) {
    console.error("Error in getStats controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getStats,
};
