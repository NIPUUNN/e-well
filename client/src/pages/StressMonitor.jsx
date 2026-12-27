
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Slider,
  Button,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Psychology,
  LocalFireDepartment,
  Spa,
  SentimentSatisfied,
  SentimentVeryDissatisfied,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import api from "../api";

const stressTriggers = [
  "Work",
  "Finances",
  "Health",
  "Relationships",
  "Family",
  "Lack of Sleep",
];

export default function StressMonitor() {
  const navigate = useNavigate();
  const [level, setLevel] = useState(5);
  const [selectedTriggers, setSelectedTriggers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const response = await api.get("/stress");
      if (response.data.success) {
        setHistory(response.data.entries || []);
      }
    } catch {
      // History is optional; logging still works without it.
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const getLevelColor = (val) => {
    if (val <= 3) return "#22c55e";
    if (val <= 7) return "#f59e0b";
    return "#ef4444";
  };

  const toggleTrigger = (trigger) => {
    setSelectedTriggers((previous) =>
      previous.includes(trigger)
        ? previous.filter((item) => item !== trigger)
        : [...previous, trigger]
    );
  };

  const handleSubmit = async () => {
    setError("");
    setSuccessMessage("");

    if (!localStorage.getItem("token")) {
      setError("Please log in again before recording your stress level.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/stress", {
        level,
        triggers: selectedTriggers,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "Unable to save stress entry.");
      }

      setSuccessMessage("Your stress entry was saved successfully.");
      setSubmitted(true);
      loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnotherEntry = () => {
    setLevel(5);
    setSelectedTriggers([]);
    setSubmitted(false);
    setError("");
    setSuccessMessage("");
  };

  return (
    <Box sx={{ maxWidth: 700, mx: "auto" }}>
      <PageHeader
        title="Stress"
        subtitle="Name the pressure, then take one next step."
        icon={<Psychology />}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      {!submitted ? (
        <Card elevation={0} sx={{ borderRadius: 4, p: 2, border: "1px solid", borderColor: "divider" }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              How stressed are you feeling right now?
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                my: 4,
                px: 2,
              }}
            >
              <SentimentSatisfied
                sx={{ color: "#22c55e", mr: 2, fontSize: 32 }}
              />

              <Slider
                value={level}
                onChange={(_, value) => setLevel(value)}
                step={1}
                marks
                min={1}
                max={10}
                valueLabelDisplay="on"
                sx={{
                  color: getLevelColor(level),
                  "& .MuiSlider-valueLabel": {
                    bgcolor: getLevelColor(level),
                  },
                }}
              />

              <SentimentVeryDissatisfied
                sx={{ color: "#ef4444", ml: 2, fontSize: 32 }}
              />
            </Box>

            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ mt: 4, mb: 2 }}
            >
              What's contributing to your stress?
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                mb: 4,
              }}
            >
              {stressTriggers.map((trigger) => (
                <Chip
                  key={trigger}
                  label={trigger}
                  onClick={() => toggleTrigger(trigger)}
                  color={
                    selectedTriggers.includes(trigger)
                      ? "primary"
                      : "default"
                  }
                  variant={
                    selectedTriggers.includes(trigger)
                      ? "filled"
                      : "outlined"
                  }
                  sx={{ borderRadius: 2, px: 1 }}
                />
              ))}
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={loading}
                sx={{ borderRadius: 4, px: 4 }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Log Stress Level"
                )}
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card
          elevation={0}
          sx={{ borderRadius: 4, textAlign: "center", py: 6, border: "1px solid", borderColor: "divider" }}
        >
          <CardContent>
            {level >= 7 ? (
              <LocalFireDepartment
                sx={{ fontSize: 80, color: "error.main", mb: 2 }}
              />
            ) : (
              <Spa
                sx={{ fontSize: 80, color: "success.main", mb: 2 }}
              />
            )}

            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Stress Level Logged
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              {level >= 7
                ? "Your stress level is high. Consider trying the Meditation timer to relax."
                : "Keep monitoring your stress and taking care of yourself."}
            </Typography>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 1, flexWrap: "wrap" }}>
              {level >= 6 && (
                <Button
                  variant="contained"
                  onClick={() => navigate(`/meditation?stress=${level}`)}
                  sx={{ borderRadius: 4, px: 3 }}
                >
                  Start meditation
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={() => navigate("/ai-chat")}
                sx={{ borderRadius: 4, px: 3 }}
              >
                Talk to AI
              </Button>
              {level >= 8 && (
                <Button
                  color="error"
                  variant="outlined"
                  onClick={() => navigate("/emergency")}
                  sx={{ borderRadius: 4, px: 3 }}
                >
                  Get help
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={handleAnotherEntry}
                sx={{ borderRadius: 4, px: 4 }}
              >
                Log Another Entry
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      <Card elevation={0} sx={{ borderRadius: 4, mt: 3, border: "1px solid", borderColor: "divider" }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Recent Stress Logs
          </Typography>
          {history.length === 0 ? (
            <Typography color="text.secondary">No stress entries yet. Log how you feel to start today's history.</Typography>
          ) : (
            history.map((entry) => (
              <Box key={entry.id} sx={{ py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                <Typography fontWeight="bold">Level {entry.level}/10</Typography>
                <Typography variant="body2" color="text.secondary">
                  {(entry.triggers || []).join(", ") || "No triggers selected"} ·{" "}
                  {new Date(entry.created_at).toLocaleString()}
                </Typography>
              </Box>
            ))
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
