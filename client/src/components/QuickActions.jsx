import { Typography, Grid, Box, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  EventOutlined,
  AssessmentOutlined,
  NotificationsOutlined,
  ErrorOutline,
} from "@mui/icons-material";

export default function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Book a visit",
      subtitle: "Schedule campus care",
      icon: <EventOutlined />,
      path: "/appointments",
      accent: "#0F766E",
    },
    {
      title: "See reports",
      subtitle: "Weekly trends and summary",
      icon: <AssessmentOutlined />,
      path: "/reports",
      accent: "#7C3AED",
    },
    {
      title: "Medicine reminder",
      subtitle: "Set or mark today's doses",
      icon: <NotificationsOutlined />,
      path: "/reminders",
      accent: "#0D9488",
    },
    {
      title: "Emergency",
      subtitle: "Campus help and contacts",
      icon: <ErrorOutline />,
      path: "/emergency",
      accent: "#DC2626",
    },
  ];

  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="h6" mb={2}>
        Need something else?
      </Typography>

      <Grid container spacing={2}>
        {actions.map((action) => (
          <Grid item xs={12} sm={6} md={3} key={action.title}>
            <Paper
              onClick={() => navigate(action.path)}
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 4,
                border: "1px solid",
                borderColor: "divider",
                cursor: "pointer",
                height: "100%",
                transition: "border-color 0.2s, transform 0.2s",
                "&:hover": {
                  borderColor: action.accent,
                  transform: "translateY(-2px)",
                },
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  display: "grid",
                  placeItems: "center",
                  color: action.accent,
                  bgcolor: `${action.accent}18`,
                  mb: 1.5,
                }}
              >
                {action.icon}
              </Box>
              <Typography fontWeight={800}>{action.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {action.subtitle}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
