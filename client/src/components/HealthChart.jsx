import { Paper, Typography } from "@mui/material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function HealthChart({ data = [] }) {
  const chartData = data.length
    ? data
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
        day,
        health: 0,
      }));

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, height: 350, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="h6" mb={2}>
        Weekly sleep score
      </Typography>

      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="health"
            stroke="#0F766E"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
}
