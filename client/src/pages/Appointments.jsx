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
  Chip,
  IconButton,
} from "@mui/material";
import { EventAvailable, CheckCircleOutline, CancelOutlined } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import SoftCard from "../components/SoftCard";
import FeedbackToast from "../components/FeedbackToast";
import { ListSkeleton } from "../components/PageLoader";

export default function Appointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [doctorName, setDoctorName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const today = new Date().toLocaleDateString("en-CA");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/appointments");
      if (response.data.success) {
        setAppointments(response.data.appointments);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setError(`Failed to load appointments: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    if (!doctorName || !date || !time) return;

    try {
      setSubmitting(true);
      await api.post("/appointments", { doctor_name: doctorName, date, time, notes });
      setDoctorName("");
      setDate("");
      setTime("");
      setNotes("");
      setToast({ open: true, message: "Appointment saved.", severity: "success" });
      fetchAppointments();
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message;
      setToast({ open: true, message: `Could not save appointment: ${errorMsg}`, severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}`, { status });
      setToast({
        open: true,
        message: status === "Completed" ? "Visit marked complete." : "Appointment cancelled.",
        severity: "success",
      });
      fetchAppointments();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setToast({ open: true, message: `Could not update appointment: ${errorMsg}`, severity: "error" });
    }
  };

  const isPast = (dateStr) => {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    return d < todayDate;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed": return "success";
      case "Cancelled": return "error";
      default: return "primary";
    }
  };

  return (
    <Box>
      <PageHeader
        title="Appointments"
        subtitle="Schedule and track campus health and counseling visits."
        icon={<EventAvailable />}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <SoftCard>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                New appointment
              </Typography>
              <Box component="form" onSubmit={handleCreateAppointment} sx={{ mt: 2 }}>
                <TextField
                  label="Doctor / specialist name"
                  fullWidth
                  required
                  margin="normal"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                />
                <TextField
                  label="Date"
                  type="date"
                  fullWidth
                  required
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: today }}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <TextField
                  label="Time"
                  type="time"
                  fullWidth
                  required
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
                <TextField
                  label="Notes (optional)"
                  fullWidth
                  multiline
                  rows={3}
                  margin="normal"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  startIcon={<EventAvailable />}
                  disabled={submitting || !doctorName || !date || !time}
                  sx={{ mt: 3, py: 1.5 }}
                >
                  Schedule
                </Button>
              </Box>
            </CardContent>
          </SoftCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <SoftCard sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="h6" gutterBottom>
                Your appointments
              </Typography>

              {loading ? (
                <ListSkeleton />
              ) : error ? (
                <Typography color="error">{error}</Typography>
              ) : appointments.length === 0 ? (
                <Typography color="text.secondary">No appointments yet. Book a visit if you need campus care.</Typography>
              ) : (
                <Paper variant="outlined" sx={{ maxHeight: 500, overflow: "auto", borderRadius: 3, mt: 2 }}>
                  <List>
                    {appointments.map((appt, index) => (
                      <div key={appt.id || index}>
                        <ListItem
                          secondaryAction={
                            appt.status === "Upcoming" && (
                              <Box>
                                {isPast(appt.date) && (
                                  <IconButton edge="end" color="success" onClick={() => handleUpdateStatus(appt.id, "Completed")} title="Mark Completed">
                                    <CheckCircleOutline />
                                  </IconButton>
                                )}
                                <IconButton edge="end" color="error" onClick={() => handleUpdateStatus(appt.id, "Cancelled")} title="Cancel">
                                  <CancelOutlined />
                                </IconButton>
                              </Box>
                            )
                          }
                        >
                          <ListItemText
                            primary={
                              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {appt.doctor_name}
                                </Typography>
                                <Chip label={appt.status} size="small" color={getStatusColor(appt.status)} />
                              </Box>
                            }
                            secondary={
                              <>
                                <Typography component="span" variant="body2" color="text.primary">
                                  {new Date(appt.date).toLocaleDateString()} at {appt.time}
                                </Typography>
                                {appt.notes && (
                                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Notes: {appt.notes}
                                  </Typography>
                                )}
                              </>
                            }
                          />
                        </ListItem>
                        {index < appointments.length - 1 && <Divider />}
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
