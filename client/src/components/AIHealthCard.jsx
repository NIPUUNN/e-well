import { Paper, Typography, Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { LocalDrink, DirectionsWalk, Bedtime, Restaurant, SmartToy } from "@mui/icons-material";

const suggestions = [
  { icon: <LocalDrink fontSize="small" />, text: "Stay hydrated throughout the day." },
  { icon: <DirectionsWalk fontSize="small" />, text: "Take regular walking and stretching breaks." },
  { icon: <Bedtime fontSize="small" />, text: "Keep a consistent sleep schedule." },
  { icon: <Restaurant fontSize="small" />, text: "Include fruits and balanced meals." },
];

export default function AIHealthCard() {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: "rgba(15,118,110,0.12)", color: "primary.main" }}>
          <SmartToy fontSize="small" />
        </Box>
        <Typography variant="h6">AI companion</Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Small steps to support your daily wellness.
      </Typography>

      {suggestions.map((suggestion) => (
        <Box
          key={suggestion.text}
          sx={{
            display: "flex",
            gap: 1.5,
            alignItems: "flex-start",
            mb: 1.6,
            color: "text.primary",
          }}
        >
          <Box sx={{ color: "primary.main", mt: 0.2 }}>{suggestion.icon}</Box>
          <Typography>{suggestion.text}</Typography>
        </Box>
      ))}

      <Box sx={{ flexGrow: 1 }} />

      <Button
        variant="contained"
        fullWidth
        onClick={() => navigate("/ai-chat")}
      >
        Talk with E-WELL
      </Button>
    </Paper>
  );
}
