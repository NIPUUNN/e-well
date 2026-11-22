
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Grid, CircularProgress, Box, Button, Typography } from "@mui/material";
import axios from "axios";

import StatCard from "../components/StatCard";
import HealthChart from "../components/HealthChart";
import AppointmentCard from "../components/AppointmentCard";
import AIHealthCard from "../components/AIHealthCard";
import ActivityTimeline from "../components/ActivityTimeline";
import QuickActions from "../components/QuickActions";
import WellnessCoach from "../components/WellnessCoach";

function FutureverseEntry() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 3,
        color: "#E2E8F0",
        background:
          "radial-gradient(500px 180px at 0% 0%, rgba(88,28,135,0.55), transparent 60%), linear-gradient(135deg, #070B18, #10233F)",
      }}
    >
      <Typography variant="overline" sx={{ color: "#67E8F9", letterSpacing: 1.4 }}>
        Futureverse
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Simulate your future. Change it today.
      </Typography>
      <Typography variant="body2" sx={{ color: "#CBD5E1", maxWidth: 640, my: 1 }}>
        Upload your academic calendar and see one balanced routine, plus the next step to take.
      </Typography>
      <Button variant="contained" onClick={() => navigate("/futureverse")}>
        Open Futureverse
      </Button>
    </Box>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    heartRate: "76",
    sleep: "0",
    water: "0",
    mood: "Not Logged",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get("/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success && response.data.stats) {
          setStats((previous) => ({
            ...previous,
            ...response.data.stats,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <FutureverseEntry />
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Heart Rate" value={`${stats.heartRate} BPM`} />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Sleep" value={`${stats.sleep} hrs`} />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Water Intake" value={`${stats.water} L`} />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <StatCard title="Mood" value={stats.mood} />
      </Grid>

      <Grid item xs={12} md={8}>
        <HealthChart />
      </Grid>

      <Grid item xs={12} md={4}>
        <AppointmentCard />
      </Grid>
      <Grid item xs={12}>
        <WellnessCoach />
      </Grid>

      <Grid item xs={12} md={6}>
        <AIHealthCard />
      </Grid>

      <Grid item xs={12} md={6}>
        <ActivityTimeline />
      </Grid>

      <Grid item xs={12}>
        <QuickActions />
      </Grid>
    </Grid>
  );
}
