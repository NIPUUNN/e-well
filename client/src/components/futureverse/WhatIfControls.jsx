import { Box, Slider, Typography } from "@mui/material";
import { glass } from "./tokens";

const FIELDS = [
  { key: "sleep_hours", label: "Daily sleep", min: 1, max: 10, step: 0.5, unit: " h" },
  { key: "study_hours", label: "Daily study cap", min: 1, max: 10, step: 0.5, unit: " h" },
  { key: "breaks", label: "Breaks per day", min: 0, max: 8, step: 1, unit: "" },
  { key: "exercise_minutes", label: "Movement", min: 0, max: 120, step: 5, unit: " min" },
];

export default function WhatIfControls({ controls, onChange }) {
  return (
    <Box sx={{ ...glass, p: 2.5 }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        See the future
      </Typography>
      <Typography variant="body2" sx={{ color: "#94A3B8", mb: 2 }}>
        This only looks ahead. Move sleep from 1 hour up to 10, or change study, breaks, and movement, and the three futures update.
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
      {FIELDS.map((field) => (
        <Box key={field.key}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2">{field.label}</Typography>
            <Typography variant="body2" sx={{ color: "#67E8F9" }}>
              {controls[field.key]}
              {field.unit}
            </Typography>
          </Box>
          <Slider
            aria-label={field.label}
            value={controls[field.key]}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={(_, value) => onChange({ ...controls, [field.key]: value })}
            sx={{ color: "#22D3EE" }}
          />
        </Box>
      ))}
      </Box>
    </Box>
  );
}
