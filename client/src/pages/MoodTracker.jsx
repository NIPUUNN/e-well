import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Box,
  Typography,
  Grid,
  CardContent,
  Button,
  List,
  ListItem,
  ListItemText,
  Paper,
  Divider,
} from "@mui/material";
import {
  SentimentSatisfiedAlt,
  SentimentVeryDissatisfied,
  SentimentNeutral,
  SentimentVerySatisfied,
  MoodBad,
} from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import SoftCard from "../components/SoftCard";
import FeedbackToast from "../components/FeedbackToast";
import { ListSkeleton } from "../components/PageLoader";

const MOODS = [
  { label: "Happy", icon: <SentimentVerySatisfied />, color: "success" },
  { label: "Good", icon: <SentimentSatisfiedAlt />, color: "primary" },
  { label: "Neutral", icon: <SentimentNeutral />, color: "info" },
  { label: "Sad", icon: <SentimentVeryDissatisfied />, color: "warning" },
  { label: "Stressed", icon: <MoodBad />, color: "error" },
];

export default function MoodTracker() {
  const navigate = useNavigate();
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const fetchMoods = async () => {
    try {
      setLoading(true);
      const response = await api.get("/mood");
      if (response.data.success) {
        setMoods(response.data.moods);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setError(`Failed to load mood history: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoods();
  }, []);

  const handleLogMood = async (moodLabel) => {
    try {
      setSubmitting(true);
      await api.post("/mood", { mood: moodLabel });
      setToast({ open: true, message: `Mood saved: ${moodLabel}`, severity: "success" });
      fetchMoods();
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setToast({ open: true, message: `Could not save mood: ${errorMsg}`, severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <PageHeader title="Mood" subtitle="A quick check-in can change the rest of the day." icon={<SentimentSatisfiedAlt />} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SoftCard>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                How are you feeling?
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {MOODS.map((mood) => (
                  <Grid item xs={6} sm={4} key={mood.label}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color={mood.color}
                      size="large"
                      startIcon={mood.icon}
                      onClick={() => handleLogMood(mood.label)}
                      disabled={submitting}
                      sx={{ py: 1.5, borderRadius: 3 }}
                    >
                      {mood.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </SoftCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SoftCard sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Mood history
              </Typography>
              {loading ? (
                <ListSkeleton />
              ) : error ? (
                <Typography color="error">{error}</Typography>
              ) : moods.length === 0 ? (
                <Typography color="text.secondary">No moods yet. Tap a feeling on the left to start today's check-in.</Typography>
              ) : (
                <Paper variant="outlined" sx={{ maxHeight: 300, overflow: "auto", borderRadius: 3 }}>
                  <List>
                    {moods.map((entry, index) => (
                      <div key={entry.id || index}>
                        <ListItem>
                          <ListItemText
                            primary={
                              <Typography variant="subtitle1" fontWeight="bold">
                                {entry.mood}
                              </Typography>
                            }
                            secondary={new Date(entry.created_at).toLocaleString()}
                          />
                        </ListItem>
                        {index < moods.length - 1 && <Divider />}
                      </div>
                    ))}
                  </List>
                </Paper>
              )}
            </CardContent>
          </SoftCard>
        </Grid>
      </Grid>

      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast((previous) => ({ ...previous, open: false }))}
      />
    </Box>
  );
}
