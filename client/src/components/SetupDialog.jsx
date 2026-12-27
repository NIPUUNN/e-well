import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import api from "../api";

const DEPARTMENTS = ["CSE", "ISE", "ECE", "EEE", "ME", "CIVIL", "AIML"];

export default function SetupDialog({ open, onClose, onSaved }) {
  const [department, setDepartment] = useState("");
  const [buddyEmail, setBuddyEmail] = useState("");
  const [examWeek, setExamWeek] = useState(false);
  const [lateNight, setLateNight] = useState(true);
  const [existing, setExisting] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    api.get("/profile")
      .then((response) => {
        if (!response.data.success) return;
        const profile = response.data.profile || {};
        setExisting(profile);
        setDepartment(profile.department || "");
        setBuddyEmail(profile.buddy_email || "");
        setLateNight(profile.late_night_mode !== false);
        setExamWeek(Boolean(profile.exam_week));
      })
      .catch(() => {});
  }, [open]);

  const save = async () => {
    if (!department) {
      setError("Choose your department to continue.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await api.post("/profile", {
        age: existing.age,
        height: existing.height,
        weight: existing.weight,
        fitness_goals: existing.fitness_goals,
        department,
        buddy_email: buddyEmail,
        late_night_mode: lateNight,
      });
      await api.post("/dashboard/exam-week", { exam_week: examWeek });
      localStorage.setItem("ewell_setup_done", "1");
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save setup. You can finish this later in Profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Set up your E-WELL space</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          A few details help exam-week warnings, batch pulse, and buddy check-ins work for you.
        </Typography>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField select label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} required>
            {DEPARTMENTS.map((dept) => (
              <MenuItem key={dept} value={dept}>{dept}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Trusted buddy email"
            value={buddyEmail}
            onChange={(e) => setBuddyEmail(e.target.value)}
            placeholder="friend@college.edu"
          />
          <FormControlLabel
            control={<Switch checked={examWeek} onChange={(e) => setExamWeek(e.target.checked)} />}
            label="Exam week is on"
          />
          <FormControlLabel
            control={<Switch checked={lateNight} onChange={(e) => setLateNight(e.target.checked)} />}
            label="Enable late-night hostel mode after 11 PM"
          />
          {error && <Typography color="error">{error}</Typography>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => { localStorage.setItem("ewell_setup_done", "1"); onClose(); }}>Later</Button>
        <Button variant="contained" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save and continue"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
