import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";

import FutureSelfPanel from "../components/futureverse/FutureSelfPanel";
import ScenarioBoard from "../components/futureverse/ScenarioBoard";
import WhatIfControls from "../components/futureverse/WhatIfControls";
import { glass, labBackground } from "../components/futureverse/tokens";

const futureTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#22D3EE" },
    secondary: { main: "#A78BFA" },
    background: { default: "#050814", paper: "#0B1224" },
    text: { primary: "#E2E8F0", secondary: "#94A3B8" },
  },
  typography: {
    fontFamily: "'Poppins', sans-serif",
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 16 },
});

const BALANCED_CONTROLS = {
  sleep_hours: 7,
  study_hours: 5,
  breaks: 4,
  exercise_minutes: 30,
};

function authConfig(extra = {}) {
  return {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...extra,
    },
  };
}

function localToday() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function nextStep(scenario) {
  if (!scenario) return "";
  const firstGap = scenario.unmet?.[0];
  if (firstGap) {
    return `Start ${firstGap.title} next. ${firstGap.unmet_hours} hours do not fit before ${firstGap.due_date} at a 6-hour study day, so begin that work and keep sleep at ${scenario.sleep_hours} hours.`;
  }
  const day = scenario.timeline?.find((entry) => entry.sessions?.length) || scenario.timeline?.[0];
  if (day?.sessions?.length) {
    const session = day.sessions[0];
    return `Next, on ${day.date}, spend ${session.hours} hours on ${session.title}. Take ${scenario.breaks} breaks and sleep ${scenario.sleep_hours} hours.`;
  }
  return `Next, sleep ${scenario.sleep_hours} hours, study up to ${scenario.study_hours} hours, and take ${scenario.breaks} breaks. Upload your academic calendar to attach this routine to real dates.`;
}

export default function Futureverse() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState(false);
  const [controls, setControls] = useState(BALANCED_CONTROLS);
  const [active, setActive] = useState("balanced");
  const [simulation, setSimulation] = useState(null);
  const [items, setItems] = useState([]);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await axios.get("/api/futureverse/context", authConfig());
        if (cancelled) return;
        setItems(response.data.academic_items || []);
        setReady(true);
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 401) navigate("/login");
        else setError("Futureverse could not be loaded.");
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    const handle = setTimeout(async () => {
      try {
        const response = await axios.post(
          "/api/futureverse/simulate",
          {
            demo,
            horizon_days: 15,
            controls,
            today: localToday(),
          },
          authConfig()
        );
        if (!cancelled) {
          setSimulation(response.data.simulation);
          setError("");
        }
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 401) navigate("/login");
        else setError("The routine could not be calculated.");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [ready, demo, revision, controls, navigate]);

  const upload = async (file) => {
    if (!file) return;
    const data = new FormData();
    data.append("calendar", file);
    setUploading(true);
    setError("");
    try {
      const response = await axios.post("/api/futureverse/calendar", data, authConfig());
      setItems(response.data.academic_items || []);
      setDemo(false);
      setNotice(response.data.message || "Calendar read.");
      setRevision((value) => value + 1);
    } catch (err) {
      if (err.response?.status === 401) navigate("/login");
      else setError(err.response?.data?.message || "That calendar could not be read.");
    } finally {
      setUploading(false);
    }
  };

  const removeItem = async (id) => {
    await axios.delete(`/api/futureverse/academics/${id}`, authConfig());
    setItems((current) => current.filter((item) => item.id !== id));
    setRevision((value) => value + 1);
  };

  const scenarios = simulation?.scenarios;
  const suggested = scenarios
    ? ["balanced", "current", "emergency"].reduce((best, id) =>
        scenarios[id].balance_score > scenarios[best].balance_score ? id : best
      )
    : "balanced";
  const plan = scenarios?.[active];
  const routine = plan?.timeline?.slice(0, 7) || [];
  const dates = demo ? simulation?.academic_window || [] : items;

  return (
    <ThemeProvider theme={futureTheme}>
      <Box sx={labBackground}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography variant="overline" sx={{ color: "#67E8F9", letterSpacing: 2 }}>
              Futureverse
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Balanced student life
            </Typography>
            <Typography variant="body2" sx={{ color: "#94A3B8", maxWidth: 560, mt: 0.5 }}>
              Move the hours to see the future, then follow the plan marked Suggested.
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="contained" disabled={uploading} onClick={() => fileRef.current?.click()}>
              {uploading ? "Reading calendar..." : "Upload calendar"}
            </Button>
            <Button variant="outlined" onClick={() => { setDemo(true); setNotice("Showing the sample calendar."); }}>
              Try sample
            </Button>
            <input
              ref={fileRef}
              hidden
              type="file"
              accept=".pdf,.ics,.csv,.txt"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                upload(file);
              }}
            />
          </Stack>
        </Stack>

        {demo ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Sample calendar. These dates are not saved to your account.
          </Alert>
        ) : null}
        {notice ? <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert> : null}
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}

        {!plan ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <WhatIfControls controls={controls} onChange={setControls} />

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ color: "#94A3B8", mb: 1 }}>
                Suggested: {scenarios[suggested].name}. That future has the highest balance score.
                A good score is 70 or above.
              </Typography>
              <Box sx={{ maxWidth: 720 }}>
                <ScenarioBoard
                  scenarios={scenarios}
                  active={active}
                  suggested={suggested}
                  onSelect={setActive}
                />
              </Box>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "340px 1fr" },
                gap: 2,
                mt: 2,
              }}
            >
              <FutureSelfPanel scenario={plan} />
              <Box sx={{ ...glass, p: { xs: 2, md: 3 } }}>
                <Typography variant="overline" sx={{ color: "#A5F3FC" }}>
                  What to do next
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, my: 1 }}>
                  {nextStep(plan)}
                </Typography>
                <Typography variant="body2" sx={{ color: "#94A3B8" }}>
                  A good balance score is 70 or above. Yours is {plan.balance_score}.
                  {plan.balance_score >= 70
                    ? " That is a good balance for this plan."
                    : " That is below a good balance, so the step above is the one to take first."}
                </Typography>
                <Typography variant="body2" sx={{ color: "#CBD5E1", mt: 2 }}>
                  Sleep {plan.sleep_hours} hours · study up to {plan.study_hours} hours · {plan.breaks} breaks · {plan.planned_recovery_hours} hours of recovery
                </Typography>
              </Box>
            </Box>

            <Box sx={{ ...glass, p: 2.5, mt: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Your routine
              </Typography>
              <Box sx={{ display: "grid", gap: 1 }}>
                {routine.map((day) => (
                  <Box
                    key={day.date}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "120px 1fr" },
                      gap: 1,
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: "rgba(255,255,255,0.04)",
                    }}
                  >
                    <Typography sx={{ color: "#67E8F9", fontWeight: 700 }}>{day.date}</Typography>
                    <Box>
                      <Typography variant="body2">
                        Sleep {day.sleep_hours}h · {day.break_count} breaks
                        {day.study_hours > 0 ? ` · ${day.study_hours}h study` : ""}
                      </Typography>
                      {day.sessions.map((session) => (
                        <Typography key={`${day.date}-${session.title}`} variant="body2" sx={{ color: "#CBD5E1" }}>
                          {session.title}: {session.hours}h
                        </Typography>
                      ))}
                      {day.deadlines.length ? (
                        <Typography variant="caption" sx={{ color: "#FDE68A" }}>
                          Due: {day.deadlines.join(", ")}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={{ ...glass, p: 2.5, mt: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Dates read from the calendar
              </Typography>
              {dates.length === 0 ? (
                <Typography variant="body2" sx={{ color: "#94A3B8", mt: 1 }}>
                  No calendar yet. Upload a PDF, ICS, CSV, or TXT file with an event name and a date.
                </Typography>
              ) : (
                dates.map((item) => (
                  <Box
                    key={item.id || `${item.title}-${item.due_date}`}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                      alignItems: "center",
                      py: 1,
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.title}</Typography>
                      <Typography variant="caption" sx={{ color: "#94A3B8" }}>
                        {item.item_type} · {item.due_date}
                        {item.remaining_hours ? ` · ${item.remaining_hours}h` : ""}
                      </Typography>
                    </Box>
                    {!demo && item.id ? (
                      <Button color="inherit" onClick={() => removeItem(item.id)}>
                        Remove
                      </Button>
                    ) : null}
                  </Box>
                ))
              )}
            </Box>
          </>
        )}
      </Box>
    </ThemeProvider>
  );
}
