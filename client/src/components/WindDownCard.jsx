import { useState } from "react";
import { Alert, Box, Button, Paper, Slider, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function WindDownCard({ windDown, onUpdated }) {
  const navigate = useNavigate();
  const [sleepTarget, setSleepTarget] = useState(windDown?.sleepTarget || 7.5);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!windDown?.visible) return null;

  const save = async (payload) => {
    setSaving(true);
    setError("");
    try {
      const response = await api.post("/campus/wind-down", payload);
      if (response.data.success) onUpdated?.(response.data.windDown);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save wind-down progress.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" fontWeight="bold">Night-before-exam wind-down</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {windDown.evening
          ? "Exam week is on. Close the day with a short reset before sleep."
          : "Exam week is on. Use this checklist tonight before you stop studying."}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {windDown.completed && (
        <Alert severity="success" sx={{ mb: 2 }}>Tonight's wind-down is saved. Protect your sleep target of {windDown.sleepTarget} hours.</Alert>
      )}

      <Stack spacing={1.5}>
        <Button variant={windDown.stressLogged ? "outlined" : "contained"} onClick={() => navigate("/stress")}>
          {windDown.stressLogged ? `Stress logged: ${windDown.stressLevel}/10` : "1. Log tonight's stress"}
        </Button>
        <Button
          variant={windDown.meditationDone ? "outlined" : "contained"}
          onClick={() => navigate(`/meditation?stress=${windDown.stressLevel || 6}`)}
        >
          {windDown.meditationDone ? "2. Breathing session done" : "2. Do a short breathing session"}
        </Button>
        <Button
          variant={windDown.caffeineCutoff ? "outlined" : "contained"}
          disabled={saving}
          onClick={() => save({ caffeine_cutoff: true, sleep_target: sleepTarget, completed: windDown.meditationDone && windDown.stressLogged })}
        >
          {windDown.caffeineCutoff ? "3. Caffeine cutoff confirmed" : "3. Confirm caffeine cutoff"}
        </Button>
        <Box>
          <Typography variant="body2">Sleep target: {sleepTarget} hours</Typography>
          <Slider min={6} max={9} step={0.5} value={sleepTarget} onChange={(_, value) => setSleepTarget(value)} />
        </Box>
        <Button
          variant="contained"
          disabled={saving}
          onClick={() => save({ caffeine_cutoff: true, sleep_target: sleepTarget, completed: true })}
        >
          Save tonight's wind-down
        </Button>
      </Stack>
    </Paper>
  );
}
