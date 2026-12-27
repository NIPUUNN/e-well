import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Button,
  Paper,
  Chip,
  Stack,
  Alert,
  MenuItem,
} from "@mui/material";
import { NotificationsActive, DeleteOutline, CheckCircleOutline } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import api from "../api";

const emptyForm = {
  title: "",
  medicine_name: "",
  dosage: "",
  remind_time: "08:00",
  repeat_daily: true,
  notes: "",
};

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReminders = async () => {
    try {
      const response = await api.get("/reminders");
      if (response.data.success) setReminders(response.data.reminders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load reminders.");
    }
  };

  useEffect(() => {
    loadReminders();
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      reminders.forEach((reminder) => {
        const time = String(reminder.remind_time).slice(0, 5);
        if (time === current && reminder.today_status !== "taken" && reminder.today_status !== "skipped") {
          setNotice(`Reminder: ${reminder.title}${reminder.dosage ? ` (${reminder.dosage})` : ""}`);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("E-WELL reminder", {
              body: `${reminder.title}${reminder.medicine_name ? ` · ${reminder.medicine_name}` : ""}`,
            });
          }
        }
      });
    }, 30000);

    return () => clearInterval(timer);
  }, [reminders]);

  const dueNow = useMemo(() => {
    const now = new Date();
    const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return reminders.filter((reminder) => String(reminder.remind_time).slice(0, 5) <= current && reminder.today_status !== "taken");
  }, [reminders]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === "repeat_daily" ? value === "true" : value,
    }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/reminders", form);
      setForm(emptyForm);
      setNotice("Reminder saved.");
      loadReminders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save reminder.");
    }
  };

  const handleLog = async (id, status) => {
    try {
      await api.post(`/reminders/${id}/log`, { status });
      setNotice(status === "taken" ? "Dose marked as taken." : "Reminder updated.");
      loadReminders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update reminder.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/reminders/${id}`);
      loadReminders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete reminder.");
    }
  };

  return (
    <Box sx={{ maxWidth: 760, mx: "auto" }}>
      <PageHeader
        title="Reminders"
        subtitle="Set medicine times, mark doses as taken, and get alerts while E-WELL is open."
        icon={<NotificationsActive />}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
      {dueNow.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {dueNow.length} reminder{dueNow.length > 1 ? "s" : ""} still need attention today.
        </Alert>
      )}

      <Paper elevation={0} sx={{ borderRadius: 4, p: 2, mb: 3, border: "1px solid", borderColor: "divider" }}>
        <Box component="form" onSubmit={handleAdd}>
          <Stack spacing={2}>
            <TextField label="Reminder title" name="title" value={form.title} onChange={handleChange} required />
            <TextField label="Medicine name" name="medicine_name" value={form.medicine_name} onChange={handleChange} />
            <TextField label="Dosage" name="dosage" value={form.dosage} onChange={handleChange} placeholder="e.g. 1 tablet" />
            <TextField label="Time" name="remind_time" type="time" value={form.remind_time} onChange={handleChange} InputLabelProps={{ shrink: true }} required />
            <TextField select label="Repeat" name="repeat_daily" value={String(form.repeat_daily)} onChange={handleChange}>
              <MenuItem value="true">Every day</MenuItem>
              <MenuItem value="false">Today only</MenuItem>
            </TextField>
            <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} />
            <Button type="submit" variant="contained">Save reminder</Button>
          </Stack>
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
        <List>
          {reminders.length === 0 ? (
            <Typography sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>
              No medicine reminders yet. Add today's first dose above.
            </Typography>
          ) : (
            reminders.map((reminder) => (
              <ListItem
                key={reminder.id}
                divider
                secondaryAction={
                  <Box>
                    <IconButton aria-label="Mark taken" color="success" onClick={() => handleLog(reminder.id, "taken")}>
                      <CheckCircleOutline />
                    </IconButton>
                    <IconButton aria-label="Delete reminder" color="error" onClick={() => handleDelete(reminder.id)}>
                      <DeleteOutline />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemText
                  primary={`${reminder.title} · ${String(reminder.remind_time).slice(0, 5)}`}
                  secondary={
                    <>
                      <Typography component="span" variant="body2" display="block">
                        {[reminder.medicine_name, reminder.dosage, reminder.repeat_daily ? "Daily" : "Once"]
                          .filter(Boolean)
                          .join(" · ")}
                      </Typography>
                      {reminder.today_status && (
                        <Chip size="small" label={`Today: ${reminder.today_status}`} sx={{ mt: 1 }} />
                      )}
                    </>
                  }
                />
              </ListItem>
            ))
          )}
        </List>
      </Paper>
    </Box>
  );
}
