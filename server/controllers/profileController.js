const { getProfileByUserId, upsertProfile } = require("../models/profileModel");

const toNullableNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
};

const getProfile = async (req, res) => {
  const user_id = req.user.id;

  try {
    const profile = await getProfileByUserId(user_id);
    if (!profile) {
      return res.status(404).json({ success: false, message: "Profile not found" });
    }
    res.status(200).json({ success: true, profile });
  } catch (error) {
    console.error("Error in getProfile controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateProfile = async (req, res) => {
  const user_id = req.user.id;
  const age = toNullableNumber(req.body.age);
  const height = toNullableNumber(req.body.height);
  const weight = toNullableNumber(req.body.weight);
  const fitness_goals = req.body.fitness_goals || "";
  const department = req.body.department ? String(req.body.department).trim().toUpperCase() : null;
  const buddy_email = req.body.buddy_email ? String(req.body.buddy_email).trim().toLowerCase() : null;
  const late_night_mode = req.body.late_night_mode === undefined ? true : Boolean(req.body.late_night_mode);
  const allowedDepartments = ["CSE", "ISE", "ECE", "EEE", "ME", "CIVIL", "AIML"];

  if (department && !allowedDepartments.includes(department)) {
    return res.status(400).json({ success: false, message: "Please choose a valid department" });
  }

  if (buddy_email && !buddy_email.includes("@")) {
    return res.status(400).json({ success: false, message: "Please enter a valid buddy email" });
  }

  if ([age, height, weight].some((value) => Number.isNaN(value))) {
    return res.status(400).json({
      success: false,
      message: "Age, height, and weight must be numbers",
    });
  }

  if (age !== null && (age < 1 || age > 120)) {
    return res.status(400).json({ success: false, message: "Please enter a valid age" });
  }

  if (height !== null && (height < 50 || height > 250)) {
    return res.status(400).json({ success: false, message: "Please enter a valid height in cm" });
  }

  if (weight !== null && (weight < 20 || weight > 300)) {
    return res.status(400).json({ success: false, message: "Please enter a valid weight in kg" });
  }

  try {
    await upsertProfile(user_id, age, height, weight, fitness_goals, department, buddy_email, late_night_mode);
    const updatedProfile = await getProfileByUserId(user_id);
    res.status(200).json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.error("Error in updateProfile controller:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
