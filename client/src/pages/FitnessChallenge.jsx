import { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  LinearProgress,
  Button,
  Chip,
  Stack,
  Alert,
} from "@mui/material";
import api from "../api";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import { FitnessCenter } from "@mui/icons-material";

export default function FitnessChallenge() {
  const [fitness, setFitness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFitness = async () => {
    try {
      const response = await api.get("/campus/fitness");
      if (response.data.success) setFitness(response.data.fitness);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load fitness challenge.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFitness();
  }, []);

  const joinChallenge = async () => {
    const response = await api.post("/campus/fitness/join");
    if (response.data.success) setFitness(response.data.fitness);
  };

  const logStretch = async () => {
    const response = await api.post("/campus/fitness/stretch");
    if (response.data.success) setFitness(response.data.fitness);
  };

  if (loading) {
    return <PageLoader />;
  }

  const challenges = fitness?.challenges || [];
  const leaderboard = fitness?.leaderboard || [];

  return (
    <Box>
      <PageHeader
        title="Fitness"
        subtitle="Today's progress comes from real sleep, water, meditation, and stretch logs."
        icon={<FitnessCenter />}
      />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper elevation={0} sx={{ p: 4, mb: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2} mb={3}>
          <Box>
            <Typography variant="h6" fontWeight="bold">Today's Wellness Challenge</Typography>
            <Typography color="text.secondary">Complete your daily wellness activities.</Typography>
          </Box>
          <Chip label={`${fitness?.overallProgress || 0}% Complete`} color="primary" />
        </Stack>
        <LinearProgress variant="determinate" value={fitness?.overallProgress || 0} sx={{ height: 10, borderRadius: 5 }} />
      </Paper>

      <Grid container spacing={3}>
        {challenges.map((challenge) => {
          const progress = Math.min((challenge.current / challenge.target) * 100, 100);
          return (
            <Grid item xs={12} sm={6} lg={3} key={challenge.title}>
              <Paper elevation={0} sx={{ p: 3, height: "100%", borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
                <Box sx={{ width: 55, height: 55, borderRadius: "50%", bgcolor: challenge.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, mb: 2 }}>
                  {challenge.symbol}
                </Box>
                <Typography variant="h6" fontWeight="bold">{challenge.title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                  {challenge.current} / {challenge.target} {challenge.unit}
                </Typography>
                <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 5 }} />
                <Typography variant="body2" fontWeight="bold" sx={{ mt: 1 }}>
                  {Math.round(progress)}% Complete
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      <Paper elevation={0} sx={{ p: 3, mt: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2}>
          <Box>
            <Typography variant="h6" fontWeight="bold">Campus Wellness Challenge</Typography>
            <Typography color="text.secondary">
              Join with your department. Stretch breaks are logged here.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={logStretch}>Log stretch break</Button>
            <Button variant="contained" onClick={joinChallenge} disabled={fitness?.joined}>
              {fitness?.joined ? "Challenge Joined" : "Join Challenge"}
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ p: 3, mt: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" fontWeight="bold" mb={3}>Department Leaderboard</Typography>
        {leaderboard.length === 0 ? (
          <Typography color="text.secondary">Join the challenge to appear on the department board.</Typography>
        ) : (
          <Stack spacing={1.5}>
            {leaderboard.map((item) => (
              <Box
                key={item.department}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: item.rank === 1 ? "rgba(217, 119, 6, 0.12)" : "action.hover",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography fontWeight="bold">
                  #{item.rank} {item.department} · {item.members} joined
                </Typography>
                <Typography fontWeight="bold" color="primary">{item.points} points</Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
