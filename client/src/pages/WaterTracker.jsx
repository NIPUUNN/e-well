import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Box,
  Typography,
  Grid,
  CardContent,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Divider,
} from "@mui/material";
import { LocalDrink, AddCircleOutline } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import SoftCard from "../components/SoftCard";
import FeedbackToast from "../components/FeedbackToast";
import { ListSkeleton } from "../components/PageLoader";

const DAILY_GOAL = 8;

export default function WaterTracker() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const fetchWater = async () => {
    try {
      setLoading(true);
      const response = await api.get("/water");
      if (response.data.success) {
        setHistory(response.data.waterHistory);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setError(`Failed to load water history: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWater();
  }, []);

  const handleLogWater = async () => {
    try {
      setSubmitting(true);
      await api.post("/water", { amount: 1 });
      setToast({ open: true, message: "Glass added. Keep sipping.", severity: "success" });
      fetchWater();
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setToast({ open: true, message: `Could not add water: ${errorMsg}`, severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().setHours(0, 0, 0, 0);
  const todaysWater = history.filter((entry) => {
    const entryDate = new Date(entry.created_at).setHours(0, 0, 0, 0);
    return entryDate === today;
  });

  const totalGlassesToday = todaysWater.reduce((sum, entry) => sum + entry.amount, 0);
  const progress = Math.min((totalGlassesToday / DAILY_GOAL) * 100, 100);

  return (
    <Box>
      <PageHeader title="Water" subtitle="Small sips keep energy steadier between classes." icon={<LocalDrink />} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SoftCard sx={{ textAlign: "center", p: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Daily goal: {DAILY_GOAL} glasses
              </Typography>

              <Box sx={{ position: "relative", display: "inline-flex", mt: 3, mb: 3 }}>
                <CircularProgress variant="determinate" value={progress} size={150} thickness={4} color="primary" />
                <Box
                  sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: "absolute",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="h4" component="div" color="text.secondary" fontWeight="bold">
                    {totalGlassesToday}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<AddCircleOutline />}
                  onClick={handleLogWater}
                  disabled={submitting}
                  sx={{ py: 1.5, px: 4 }}
                >
                  Add 1 glass
                </Button>
              </Box>
            </CardContent>
          </SoftCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SoftCard sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent history
              </Typography>
              {loading ? (
                <ListSkeleton />
              ) : error ? (
                <Typography color="error">{error}</Typography>
              ) : history.length === 0 ? (
                <Typography color="text.secondary">No water logged yet. Add your first glass to start today's goal.</Typography>
              ) : (
                <Paper variant="outlined" sx={{ maxHeight: 300, overflow: "auto", borderRadius: 3 }}>
                  <List>
                    {history.map((entry, index) => (
                      <div key={entry.id || index}>
                        <ListItem>
                          <ListItemText
                            primary={
                              <Typography variant="subtitle1" fontWeight="bold" sx={{ display: "flex", alignItems: "center" }}>
                                <LocalDrink fontSize="small" sx={{ mr: 1, color: "primary.main" }} />
                                {entry.amount} {entry.amount > 1 ? "Glasses" : "Glass"}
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
