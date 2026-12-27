import { Box, Typography } from "@mui/material";
import { Spa } from "@mui/icons-material";

export default function BrandMark({ light = false, compact = false }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
      <Box
        sx={{
          width: compact ? 36 : 44,
          height: compact ? 36 : 44,
          borderRadius: "16px",
          display: "grid",
          placeItems: "center",
          background: light ? "rgba(255,255,255,0.12)" : "linear-gradient(160deg, #0F766E, #14B8A6)",
          color: "#fff",
          boxShadow: light ? "none" : "0 10px 24px rgba(15, 118, 110, 0.25)",
        }}
      >
        <Spa fontSize={compact ? "small" : "medium"} />
      </Box>
      <Box>
        <Typography
          sx={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 700,
            letterSpacing: 0.4,
            color: light ? "#ECFDF8" : "text.primary",
            lineHeight: 1,
            fontSize: compact ? 20 : 26,
          }}
        >
          E-WELL
        </Typography>
        {!compact && (
          <Typography sx={{ color: light ? "#A7C4BC" : "text.secondary", fontSize: 12, mt: 0.4 }}>
            Engineering Wellness
          </Typography>
        )}
      </Box>
    </Box>
  );
}
