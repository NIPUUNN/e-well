import { Box, Button, LinearProgress, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function RecoveryPlanCard({ plan }) {
  const navigate = useNavigate();
  if (!plan) return null;

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" fontWeight="bold">3-day recovery plan</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Built from your current {plan.band.toLowerCase()} signal. Steps tick off as you log real activity.
      </Typography>
      <LinearProgress variant="determinate" value={plan.progress || 0} sx={{ height: 8, borderRadius: 4, mb: 2 }} />
      <Typography variant="body2" sx={{ mb: 2 }}>{plan.progress || 0}% complete</Typography>

      {plan.days?.map((day) => (
        <Box key={day.day} sx={{ mb: 2 }}>
          <Typography fontWeight="bold">Day {day.day}: {day.title}</Typography>
          {day.steps.map((step) => (
            <Box key={step.id} sx={{ display: "flex", justifyContent: "space-between", gap: 1, mt: 1, alignItems: "center" }}>
              <Typography variant="body2" sx={{ textDecoration: step.done ? "line-through" : "none" }}>
                {step.done ? "Done · " : ""}{step.label}
              </Typography>
              {!step.done && (
                <Button size="small" onClick={() => navigate(step.path)}>Open</Button>
              )}
            </Box>
          ))}
        </Box>
      ))}
    </Paper>
  );
}
