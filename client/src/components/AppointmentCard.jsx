import { Paper, Typography, Box, Avatar, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function AppointmentCard({ appointment }) {
  const navigate = useNavigate();

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, width: "100%", height: "100%", border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" mb={3}>
        Upcoming visit
      </Typography>

      {appointment ? (
        <>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Avatar sx={{ width: 56, height: 56, bgcolor: "primary.main", fontSize: 22 }}>
              {appointment.doctor_name?.charAt(0) || "D"}
            </Avatar>
            <Box>
              <Typography fontWeight={800}>{appointment.doctor_name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {appointment.status}
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ mb: 1 }}>
            Date: {new Date(appointment.date).toLocaleDateString()}
          </Typography>
          <Typography sx={{ mb: 1 }}>Time: {appointment.time}</Typography>
          <Typography sx={{ mb: 3 }}>
            {appointment.notes || "No notes added"}
          </Typography>
        </>
      ) : (
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          No upcoming appointments. Book a visit if you need campus care.
        </Typography>
      )}

      <Button
        variant="contained"
        fullWidth
        onClick={() => navigate("/appointments")}
      >
        {appointment ? "View details" : "Book appointment"}
      </Button>
    </Paper>
  );
}
