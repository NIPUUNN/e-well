const reminderModel = require("../models/reminderModel");

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const getReminders = async (req, res) => {
  try {
    const reminders = await reminderModel.getRemindersByUser(req.user.id);
    res.json({ success: true, reminders });
  } catch (error) {
    console.error("Get reminders error:", error.message);
    res.status(500).json({ success: false, message: "Unable to load reminders." });
  }
};

const addReminder = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const remind_time = String(req.body.remind_time || "").slice(0, 5);

    if (!title) {
      return res.status(400).json({ success: false, message: "Reminder title is required." });
    }
    if (!timePattern.test(remind_time)) {
      return res.status(400).json({ success: false, message: "Please provide a valid reminder time." });
    }

    const reminder = await reminderModel.createReminder(req.user.id, {
      title,
      medicine_name: String(req.body.medicine_name || "").trim(),
      dosage: String(req.body.dosage || "").trim(),
      remind_time,
      repeat_daily: req.body.repeat_daily !== false,
      notes: String(req.body.notes || "").trim(),
    });

    res.status(201).json({ success: true, reminder });
  } catch (error) {
    console.error("Add reminder error:", error.message);
    res.status(500).json({ success: false, message: "Unable to save reminder." });
  }
};

const removeReminder = async (req, res) => {
  try {
    const deleted = await reminderModel.deleteReminder(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Reminder not found." });
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Delete reminder error:", error.message);
    res.status(500).json({ success: false, message: "Unable to delete reminder." });
  }
};

const completeReminder = async (req, res) => {
  try {
    const status = req.body.status;
    if (!["taken", "skipped", "snoozed"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid reminder status." });
    }

    const log = await reminderModel.logReminder(req.params.id, req.user.id, status);
    if (!log) {
      return res.status(404).json({ success: false, message: "Reminder not found." });
    }
    res.json({ success: true, log });
  } catch (error) {
    console.error("Log reminder error:", error.message);
    res.status(500).json({ success: false, message: "Unable to update reminder." });
  }
};

module.exports = {
  getReminders,
  addReminder,
  removeReminder,
  completeReminder,
};
