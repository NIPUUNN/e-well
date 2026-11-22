import { Box, Typography } from "@mui/material";
import { glass } from "./tokens";

const ORDER = ["current", "balanced", "emergency"];

export default function ScenarioBoard({ scenarios, active, onSelect, suggested }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: 1,
      }}
    >
      {ORDER.map((id) => {
        const scenario = scenarios[id];
        const selected = active === id;
        const isSuggested = suggested === id;
        return (
          <Box
            key={id}
            component="button"
            type="button"
            onClick={() => onSelect(id)}
            sx={{
              ...glass,
              p: 1.25,
              m: 0,
              width: "100%",
              minWidth: 0,
              textAlign: "left",
              cursor: "pointer",
              color: "inherit",
              borderColor: isSuggested
                ? "rgba(134, 239, 172, 0.85)"
                : selected
                  ? "rgba(34, 211, 238, 0.85)"
                  : "rgba(125, 211, 252, 0.28)",
            }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, color: isSuggested ? "#86EFAC" : "#64748B", letterSpacing: 0.4 }}
            >
              {isSuggested ? "Suggested" : "Future"}
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25, mt: 0.25 }}>
              {scenario.name}
            </Typography>
            <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#67E8F9", lineHeight: 1.2 }}>
              {scenario.balance_score}
            </Typography>
            <Typography variant="caption" sx={{ color: "#94A3B8", display: "block" }}>
              {scenario.balance_score >= 70 ? "Good balance, 70+" : "Below 70"}
            </Typography>
            <Typography variant="caption" sx={{ color: "#CBD5E1", display: "block", mt: 0.5 }}>
              Sleep {scenario.sleep_hours}h · study {scenario.study_hours}h
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
