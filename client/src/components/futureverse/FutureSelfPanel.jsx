import { Box, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { glass } from "./tokens";

function tone(pressure) {
  if (pressure >= 70) return "#FBBF24";
  if (pressure >= 45) return "#C4B5FD";
  return "#22D3EE";
}

export default function FutureSelfPanel({ scenario }) {
  const reduce = useReducedMotion();
  const color = tone(scenario.avg_pressure);

  return (
    <Box sx={{ ...glass, p: { xs: 2, md: 3 }, height: "100%" }}>
      <Typography variant="overline" sx={{ color: "#67E8F9", letterSpacing: 1.6 }}>
        Future self · simulated
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
        {scenario.name}
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", my: 1 }}>
        <Box sx={{ position: "relative", width: 210, height: 210 }}>
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `1px dashed ${color}`,
              boxShadow: `0 0 28px ${color}55`,
            }}
            animate={reduce ? undefined : { rotate: 360 }}
            transition={reduce ? undefined : { duration: 28, repeat: Infinity, ease: "linear" }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 18,
              borderRadius: "50%",
              background: `radial-gradient(circle at 50% 35%, ${color}55, rgba(5,8,20,0.2) 68%)`,
              border: "1px solid rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="92" height="140" viewBox="0 0 92 140" aria-hidden="true">
              <circle cx="46" cy="24" r="16" fill="none" stroke="#E2E8F0" strokeWidth="2" />
              <path
                d="M46 42 v28 M28 54 h36 M46 70 l-16 34 M46 70 l16 34"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="46" cy="24" r="4" fill={color} />
            </svg>
          </Box>
          <Box
            sx={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 28,
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1, color }}>
              {scenario.balance_score}
            </Typography>
            <Typography variant="caption" sx={{ color: "#CBD5E1" }}>
              balance score
            </Typography>
          </Box>
        </Box>
      </Box>

      <Typography variant="body2" sx={{ color: "#CBD5E1", textAlign: "center" }}>
        {scenario.fit_label}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1,
          mt: 2,
        }}
      >
        {[
          ["Sleep", `${scenario.sleep_hours}h`],
          ["Study cap", `${scenario.study_hours}h`],
          ["Recovery", `${scenario.planned_recovery_hours}h`],
        ].map(([label, value]) => (
          <Box key={label} sx={{ textAlign: "center" }}>
            <Typography variant="caption" sx={{ color: "#94A3B8" }}>
              {label}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>{value}</Typography>
          </Box>
        ))}
      </Box>
      <Typography variant="body2" sx={{ display: "block", mt: 2, color: "#E2E8F0", textAlign: "center" }}>
        A good balance score is 70 or above.
      </Typography>
      <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "#94A3B8", textAlign: "center" }}>
        {scenario.balance_score >= 70
          ? "This plan is in that range. Sleep, breaks, and the deadlines that fit are in balance."
          : `This plan is ${scenario.balance_score}. Follow the next step to bring it toward 70.`}
      </Typography>
    </Box>
  );
}
