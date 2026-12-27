import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function LateNightCard({ lateNight }) {
  const navigate = useNavigate();
  if (!lateNight?.enabled) return null;

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider", bgcolor: lateNight.active ? "#0F3D38" : "background.paper", color: lateNight.active ? "#ECFDF8" : "inherit" }}>
      <Typography variant="h6" fontWeight="bold">Late-night hostel mode</Typography>
      <Typography variant="body2" sx={{ mb: 2, opacity: 0.85 }}>
        {lateNight.active
          ? "It is late. Shift from study mode to sleep protection."
          : "After 11 PM, E-WELL will nudge you to stop studying, skip extra water, and protect sleep."}
      </Typography>
      {lateNight.active && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {lateNight.nextReminderHint} Water today: {lateNight.waterGlasses} glasses.
        </Alert>
      )}
      <Stack direction="row" spacing={1} flexWrap="wrap">
        <Button variant="contained" onClick={() => navigate("/sleep")}>Log sleep</Button>
        <Button variant="outlined" onClick={() => navigate("/meditation")} sx={lateNight.active ? { color: "#ECFDF8", borderColor: "#5EEAD4" } : undefined}>
          Wind down
        </Button>
        <Button variant="outlined" onClick={() => navigate("/reminders")} sx={lateNight.active ? { color: "#ECFDF8", borderColor: "#5EEAD4" } : undefined}>
          Tomorrow's reminders
        </Button>
      </Stack>
    </Paper>
  );
}
