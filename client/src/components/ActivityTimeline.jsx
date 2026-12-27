import { Paper, Typography, Box } from "@mui/material";

const labels = {
  mood: "Mood logged",
  water: "Water logged",
  sleep: "Sleep logged",
  stress: "Stress logged",
  appointment: "Appointment booked",
};

export default function ActivityTimeline({ activities = [] }) {
  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: "100%", border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" mb={2}>
        Recent activity
      </Typography>

      {activities.length === 0 ? (
        <Typography color="text.secondary">No check-ins yet. Start with mood, water, or sleep.</Typography>
      ) : (
        activities.map((item, index) => (
          <Box
            key={`${item.type}-${item.created_at}-${index}`}
            sx={{
              py: 1.2,
              borderBottom:
                index !== activities.length - 1 ? "1px solid" : "none",
              borderColor: "divider",
            }}
          >
            <Typography fontWeight={700}>
              {labels[item.type] || "Activity"}: {item.detail}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date(item.created_at).toLocaleString()}
            </Typography>
          </Box>
        ))
      )}
    </Paper>
  );
}
