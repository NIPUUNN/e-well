import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import { SelfImprovement, WaterDrop, Bedtime, Mood } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const actions = [
  { label: "Log mood", path: "/mood", icon: <Mood /> },
  { label: "Log stress", path: "/stress", icon: <SelfImprovement /> },
  { label: "Add water", path: "/water", icon: <WaterDrop /> },
  { label: "Log sleep", path: "/sleep", icon: <Bedtime /> },
];

export default function WelcomeHero({ name, examRisk, stats }) {
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 5,
        overflow: "hidden",
        position: "relative",
        color: "#F4FFFB",
        background: "linear-gradient(135deg, #0F3D38 0%, #0F766E 52%, #14958A 100%)",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          right: -40,
          top: -50,
          width: 220,
          height: 220,
          borderRadius: "50%",
          bgcolor: "rgba(255,255,255,0.08)",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          right: 80,
          bottom: -70,
          width: 180,
          height: 180,
          borderRadius: "50%",
          bgcolor: "rgba(251, 191, 36, 0.16)",
        }}
      />

      <Stack spacing={2} sx={{ position: "relative", zIndex: 1 }}>
        <Chip
          label={examRisk?.examWeek ? "Exam week support is on" : "Your daily wellness space"}
          sx={{ alignSelf: "flex-start", bgcolor: "rgba(255,255,255,0.14)", color: "#ECFDF8", fontWeight: 700 }}
        />
        <Box>
          <Typography variant="h4" sx={{ color: "#fff", mb: 1 }}>
            {greeting}{name ? `, ${name.split(" ")[0]}` : ""}
          </Typography>
          <Typography sx={{ color: "#D1FAE5", maxWidth: 560 }}>
            Small check-ins keep campus life steadier. Start with mood, stress, water, or sleep, then come back to see how the week is going.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {actions.map((action) => (
            <Button
              key={action.path}
              startIcon={action.icon}
              onClick={() => navigate(action.path)}
              sx={{
                bgcolor: "rgba(255,255,255,0.12)",
                color: "#fff",
                "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
              }}
            >
              {action.label}
            </Button>
          ))}
        </Stack>

        <Typography variant="body2" sx={{ color: "#CCFBF1" }}>
          Today: sleep {stats?.sleep || 0} hrs · water {stats?.water || 0} L · mood {stats?.mood || "not logged"}
        </Typography>
      </Stack>
    </Paper>
  );
}
