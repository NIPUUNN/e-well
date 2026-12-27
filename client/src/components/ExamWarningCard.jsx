import { Alert, Box, Button, Chip, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const bandColor = {
  Stable: "success",
  Watch: "warning",
  "Needs support": "error",
  "Not enough data": "default",
};

export default function ExamWarningCard({ examRisk, onToggleExamWeek }) {
  const navigate = useNavigate();

  if (!examRisk) return null;

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Box>
          <Typography variant="h6" fontWeight="bold">
            Exam-week early warning
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Weekly signal from sleep, stress, mood, and burnout.
          </Typography>
        </Box>
        <Chip label={examRisk.band} color={bandColor[examRisk.band] || "default"} />
      </Box>

      {examRisk.reasons?.map((reason) => (
        <Typography key={reason} variant="body2" sx={{ mb: 0.5 }}>
          {reason}
        </Typography>
      ))}

      {examRisk.band === "Needs support" && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          This week looks heavy. Use meditation, talk to the AI assistant, or open Emergency Help if you need a person now.
        </Alert>
      )}

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
        <Button variant={examRisk.examWeek ? "contained" : "outlined"} onClick={onToggleExamWeek}>
          {examRisk.examWeek ? "Exam week on" : "Turn on exam week"}
        </Button>
        <Button onClick={() => navigate("/stress")}>Log stress</Button>
        <Button onClick={() => navigate("/meditation")}>Meditate</Button>
        <Button onClick={() => navigate("/survey")}>Burnout survey</Button>
      </Box>
    </Paper>
  );
}
