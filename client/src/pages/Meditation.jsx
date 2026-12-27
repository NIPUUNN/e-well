import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, Typography, Button, Paper, Slider, Alert, Stack } from "@mui/material";
import { SelfImprovement, PlayArrow, Stop } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import api from "../api";

export default function Meditation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialBefore = Number(searchParams.get("stress"));
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState("Inhale");
  const [timeLeft, setTimeLeft] = useState(60);
  const [stressBefore, setStressBefore] = useState(
    Number.isInteger(initialBefore) && initialBefore >= 1 && initialBefore <= 10 ? initialBefore : 5
  );
  const [stressAfter, setStressAfter] = useState(5);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get("/meditation").then((response) => {
      if (response.data.success) setHistory(response.data.sessions || []);
    }).catch(() => {});
  }, [saved]);

  useEffect(() => {
    let interval = null;
    let phaseInterval = null;

    if (active && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

      phaseInterval = setInterval(() => {
        setPhase((prev) => {
          if (prev === "Inhale") return "Hold";
          if (prev === "Hold") return "Exhale";
          return "Inhale";
        });
      }, 4000);
    } else if (timeLeft === 0) {
      setActive(false);
      setPhase("Done");
      setFinished(true);
    }

    return () => {
      clearInterval(interval);
      clearInterval(phaseInterval);
    };
  }, [active, timeLeft]);

  const handleToggle = () => {
    if (!active && timeLeft === 0) {
      setTimeLeft(60);
      setPhase("Inhale");
      setFinished(false);
      setSaved(null);
    }
    setActive(!active);
  };

  const handleSave = async () => {
    setError("");
    try {
      const response = await api.post("/meditation", {
        duration_seconds: 60,
        stress_before: stressBefore,
        stress_after: stressAfter,
      });
      if (response.data.success) {
        setSaved(response.data.session);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save this session.");
    }
  };

  const change = saved ? saved.stress_before - saved.stress_after : null;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", minHeight: "80vh" }}>
      <Box sx={{ width: "100%" }}>
        <PageHeader
          title="Breathe"
          subtitle="Rate stress before and after a short session to see if it helped."
          icon={<SelfImprovement />}
        />
      </Box>

      {!active && !finished && (
        <Paper sx={{ p: 3, mb: 3, width: "100%", maxWidth: 420 }}>
          <Typography gutterBottom>Stress before session: {stressBefore}/10</Typography>
          <Slider min={1} max={10} value={stressBefore} onChange={(_, value) => setStressBefore(value)} />
        </Paper>
      )}

      <Box
        sx={{
          width: { xs: 240, sm: 300 },
          height: { xs: 240, sm: 300 },
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "primary.light",
          transition: "all 4s ease-in-out",
          transform: active && phase === "Inhale" ? "scale(1.18)" : active && phase === "Exhale" ? "scale(0.86)" : "scale(1)",
          boxShadow: active ? "0 0 40px rgba(15, 118, 110, 0.45)" : "none",
          mb: 4,
        }}
      >
        <Paper
          elevation={4}
          sx={{
            width: { xs: 168, sm: 200 },
            height: { xs: 168, sm: 200 },
            borderRadius: "50%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "white",
            zIndex: 2,
          }}
        >
          <SelfImprovement sx={{ fontSize: 60, color: "primary.main", mb: 1 }} />
          <Typography variant="h5" fontWeight="bold" color="primary.main">
            {active ? phase : "Ready"}
          </Typography>
          <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </Typography>
        </Paper>
      </Box>

      {!finished && (
        <Button
          variant="contained"
          size="large"
          color={active ? "error" : "primary"}
          startIcon={active ? <Stop /> : <PlayArrow />}
          onClick={handleToggle}
          sx={{ borderRadius: 8, px: 4, py: 1.5, fontSize: "1.1rem" }}
        >
          {active ? "Stop Session" : "Start Session"}
        </Button>
      )}

      {finished && (
        <Paper sx={{ p: 3, width: "100%", maxWidth: 460 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            How stressed do you feel now?
          </Typography>
          <Slider min={1} max={10} value={stressAfter} onChange={(_, value) => setStressAfter(value)} />
          <Typography sx={{ mb: 2 }}>After session: {stressAfter}/10</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {saved ? (
            <Alert severity={change > 0 ? "success" : "info"} sx={{ mb: 2 }}>
              Stress moved from {saved.stress_before}/10 to {saved.stress_after}/10
              {change > 0 ? ` · dropped by ${change}` : change < 0 ? ` · rose by ${Math.abs(change)}` : " · no change"}.
            </Alert>
          ) : (
            <Button variant="contained" onClick={handleSave} sx={{ mb: 2 }}>
              Save before/after result
            </Button>
          )}
          <Stack direction="row" spacing={1}>
            <Button onClick={() => { setTimeLeft(60); setFinished(false); setPhase("Inhale"); setSaved(null); }}>
              Start again
            </Button>
            <Button onClick={() => navigate("/stress")}>Back to stress</Button>
          </Stack>
        </Paper>
      )}

      {history.length > 0 && (
        <Paper sx={{ p: 3, mt: 4, width: "100%", maxWidth: 460 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>Recent sessions</Typography>
          {history.map((session) => (
            <Typography key={session.id} variant="body2" sx={{ mb: 1 }}>
              {session.stress_before}/10 → {session.stress_after}/10 · {new Date(session.created_at).toLocaleString()}
            </Typography>
          ))}
        </Paper>
      )}
    </Box>
  );
}
