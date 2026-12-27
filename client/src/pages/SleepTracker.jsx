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
  TextField,
  MenuItem,
  Chip,
  Stack,
} from "@mui/material";
import { Bedtime } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import SoftCard from "../components/SoftCard";
import FeedbackToast from "../components/FeedbackToast";
import { ListSkeleton } from "../components/PageLoader";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const QUALITIES = ["Poor", "Fair", "Good", "Excellent"];
const HOUR_CHIPS = ["6", "6.5", "7", "7.5", "8", "8.5"];

export default function SleepTracker() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [hours, setHours] = useState("");
  const [quality, setQuality] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const fetchSleep = async () => {
    try {
      setLoading(true);
      const response = await api.get("/sleep");
      if (response.data.success) {
        setHistory(response.data.sleepHistory);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setError(`Failed to load sleep history: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSleep();
  }, []);

  const handleLogSleep = async (e) => {
    e.preventDefault();
    if (!hours || !quality) return;

    try {
      setSubmitting(true);
      await api.post("/sleep", { hours: parseFloat(hours), quality });
      setHours("");
      setQuality("");
      setToast({ open: true, message: "Sleep saved for today.", severity: "success" });
      fetchSleep();
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setToast({ open: true, message: `Could not save sleep: ${errorMsg}`, severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const chartData = [...history].reverse().slice(-7).map((entry) => {
    const dateObj = new Date(entry.created_at);
    return {
      date: `${dateObj.getMonth() + 1}/${dateObj.getDate()}`,
      hours: parseFloat(entry.hours),
    };
  });

  return (
    <Box>
      <PageHeader
        title="Sleep"
        subtitle="Protect rest during study weeks and hostel nights."
        icon={<Bedtime />}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <SoftCard>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Log last night
              </Typography>
              <Box component="form" onSubmit={handleLogSleep} sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Quick hours
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                  {HOUR_CHIPS.map((value) => (
                    <Chip
                      key={value}
                      label={`${value}h`}
                      clickable
                      color={hours === value ? "primary" : "default"}
                      variant={hours === value ? "filled" : "outlined"}
                      onClick={() => setHours(value)}
                    />
                  ))}
                </Stack>
                <TextField
                  label="Hours slept"
                  type="number"
                  fullWidth
                  required
                  margin="normal"
                  inputProps={{ step: "0.5", min: "0", max: "24" }}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                />
                <TextField
                  select
                  label="Sleep quality"
                  fullWidth
                  required
                  margin="normal"
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                >
                  {QUALITIES.map((q) => (
                    <MenuItem key={q} value={q}>
                      {q}
                    </MenuItem>
                  ))}
                </TextField>

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  startIcon={<Bedtime />}
                  disabled={submitting || !hours || !quality}
                  sx={{ mt: 3, py: 1.5 }}
                >
                  Save sleep
                </Button>
              </Box>
            </CardContent>
          </SoftCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <SoftCard sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="h6" gutterBottom>
                Recent sleep
              </Typography>

              {loading ? (
                <ListSkeleton />
              ) : error ? (
                <Typography color="error">{error}</Typography>
              ) : history.length === 0 ? (
                <Typography color="text.secondary">No sleep logged yet. Add last night's hours to start your rest history.</Typography>
              ) : (
                <>
                  <Box sx={{ height: 250, mt: 2, mb: 4 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                        <Bar dataKey="hours" fill="#0F766E" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>

                  <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                    History
                  </Typography>
                  <Paper variant="outlined" sx={{ maxHeight: 200, overflow: "auto", borderRadius: 3 }}>
                    <List>
                      {history.map((entry, index) => (
                        <div key={entry.id || index}>
                          <ListItem>
                            <ListItemText
                              primary={
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {entry.hours} hours ({entry.quality})
                                </Typography>
                              }
                              secondary={new Date(entry.created_at).toLocaleString()}
                            />
                          </ListItem>
                          {index < history.length - 1 && <Divider />}
                        </div>
                      ))}
                    </List>
                  </Paper>
                </>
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
