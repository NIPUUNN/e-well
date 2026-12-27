import { useEffect, useState } from "react";
import { Box, Typography, Card, CardContent, Grid, Paper, Alert, Button, Stack } from "@mui/material";
import { Assessment, Timeline } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import api from "../api";

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await api.get("/dashboard/reports");
        if (response.data.success) {
          setReports(response.data.reports);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  if (loading) {
    return <PageLoader />;
  }

  const sleepData = reports?.sleepData || [];
  const waterData = reports?.waterData || [];
  const summary = reports?.counselorSummary;

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <PageHeader
          title="Reports"
          subtitle="Weekly insights from sleep, water, mood, and recovery."
          icon={<Assessment />}
        />
        <Button variant="contained" onClick={() => window.print()} sx={{ mt: { xs: 0, md: 0.5 } }}>
          Print counselor summary
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 4, height: "100%", border: "1px solid", borderColor: "divider" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <Timeline sx={{ color: "#8b5cf6", mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">Weekly Sleep Trends</Typography>
              </Box>
              <Box sx={{ height: 300, width: "100%" }}>
                <ResponsiveContainer>
                  <AreaChart data={sleepData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="hours" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSleep)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 4, height: "100%", border: "1px solid", borderColor: "divider" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <Assessment sx={{ color: "primary.main", mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">Weekly Hydration</Typography>
              </Box>
              <Box sx={{ height: 300, width: "100%" }}>
                <ResponsiveContainer>
                  <BarChart data={waterData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="glasses" fill="#0F766E" radius={[4, 4, 0, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 4, bgcolor: "primary.main", color: "white", borderRadius: 4, display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 3 }}>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h3" fontWeight="bold">{reports?.avgSleep || "0.0"}h</Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.8 }}>Avg. Sleep</Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h3" fontWeight="bold">{reports?.avgGlasses || "0.0"}</Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.8 }}>Avg. Glasses</Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h3" fontWeight="bold">{reports?.moodLogs || 0}</Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.8 }}>Mood Logs</Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h3" fontWeight="bold">{reports?.goalCompletion || 0}%</Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.8 }}>Goal Completion</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 4, height: "100%", border: "1px solid", borderColor: "divider" }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Trigger insights</Typography>
              {(reports?.insights || []).map((insight) => (
                <Typography key={insight} variant="body2" sx={{ mb: 1 }}>{insight}</Typography>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 4, height: "100%", border: "1px solid", borderColor: "divider" }} className="counselor-summary">
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Counselor-ready weekly summary</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                One-page snapshot for a campus clinic or counseling visit.
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2">Band: {summary?.band || "Not enough data"}</Typography>
                <Typography variant="body2">Exam week: {summary?.examWeek ? "On" : "Off"}</Typography>
                <Typography variant="body2">Average sleep: {summary?.metrics?.avgSleep ?? "n/a"} hrs</Typography>
                <Typography variant="body2">Average stress: {summary?.metrics?.avgStress ?? "n/a"}/10</Typography>
                <Typography variant="body2">Burnout: {summary?.burnout ?? "n/a"}%</Typography>
                <Typography variant="body2">
                  Medicines marked taken this week: {summary?.medicine?.taken || 0}
                </Typography>
                {(summary?.reasons || []).map((reason) => (
                  <Typography key={reason} variant="body2">• {reason}</Typography>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
