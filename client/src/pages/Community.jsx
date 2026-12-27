import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { Forum } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import { useNavigate } from "react-router-dom";
import api from "../api";

const MOODS = ["Happy", "Good", "Neutral", "Sad", "Stressed"];

export default function Community() {
  const navigate = useNavigate();
  const [pulse, setPulse] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPulse = async () => {
    try {
      const response = await api.get("/campus/community/pulse");
      if (response.data.success) setPulse(response.data.pulse);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load batch pulse.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPulse();
  }, []);

  const checkIn = async (mood) => {
    setSaving(true);
    setError("");
    try {
      const response = await api.post("/campus/community/checkin", { mood });
      if (response.data.success) setPulse(response.data.pulse);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save check-in.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ maxWidth: 900, mx: "auto" }}>
        <PageHeader
          title="Batch pulse"
          subtitle="See how departments are feeling this week. Names stay private."
          icon={<Forum />}
        />
        <PageLoader />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto" }}>
      <PageHeader
        title="Batch pulse"
        subtitle="See how departments are feeling this week. Names stay private."
        icon={<Forum />}
      />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {!loading && !pulse?.department && (
        <Alert severity="info" sx={{ mb: 3 }} action={<Button onClick={() => navigate("/profile")}>Open Profile</Button>}>
          Set your department in Profile to join this week's pulse.
        </Alert>
      )}

      <Card elevation={0} sx={{ mb: 4, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            How is your week going?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {pulse?.myCheckin
              ? `You checked in as ${pulse.myCheckin.mood} for ${pulse.department}.`
              : "One anonymous mood check-in per week."}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {MOODS.map((mood) => (
              <Button
                key={mood}
                variant={pulse?.myCheckin?.mood === mood ? "contained" : "outlined"}
                disabled={saving || loading || !pulse?.department}
                onClick={() => checkIn(mood)}
              >
                {mood}
              </Button>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {(pulse?.departments || []).length === 0 ? (
          <Grid item xs={12}>
            <Typography color="text.secondary">No department check-ins yet this week.</Typography>
          </Grid>
        ) : (
          pulse.departments.map((dept) => (
            <Grid item xs={12} md={6} key={dept.department}>
              <Card elevation={0} sx={{ borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                    <Typography variant="h6" fontWeight="bold">{dept.department}</Typography>
                    <Chip label={`${dept.total} check-in${dept.total === 1 ? "" : "s"}`} size="small" />
                  </Box>
                  {Object.entries(dept.moods).map(([mood, count]) => (
                    <Box key={mood} sx={{ mb: 1.5 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2">{mood}</Typography>
                        <Typography variant="body2">{count}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.round((count / dept.total) * 100)}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
}
