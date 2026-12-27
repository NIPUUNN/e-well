import { useState } from "react";
import { Alert, Box, Button, Paper, Typography } from "@mui/material";
import api from "../api";

export default function BuddyCard({ buddy, examRisk, onChanged }) {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const ping = async () => {
    setError("");
    try {
      await api.post("/campus/buddy/ping", {
        reason: examRisk?.band === "Needs support" ? "needs-support" : "check-in",
      });
      setNotice("Check-in sent to your buddy.");
      onChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send buddy check-in.");
    }
  };

  const ack = async (id) => {
    await api.post(`/campus/buddy/${id}/ack`);
    onChanged?.();
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" fontWeight="bold">Trusted-person check-in</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {buddy?.buddyEmail
          ? `Buddy: ${buddy.buddyEmail}`
          : "Add a buddy email in Profile so someone trusted can check on you."}
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}

      {buddy?.incoming?.length > 0 && (
        <Box sx={{ mb: 2 }}>
          {buddy.incoming.map((alert) => (
            <Alert
              key={alert.id}
              severity="warning"
              sx={{ mb: 1 }}
              action={<Button color="inherit" size="small" onClick={() => ack(alert.id)}>Got it</Button>}
            >
              {alert.full_name} asked you to check in: {alert.message}
            </Alert>
          ))}
        </Box>
      )}

      <Button variant="contained" onClick={ping} disabled={!buddy?.buddyEmail}>
        Ask buddy to check on me
      </Button>
    </Paper>
  );
}
