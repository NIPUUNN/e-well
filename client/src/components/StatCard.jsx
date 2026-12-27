import { Box, Paper, Typography } from "@mui/material";

export default function StatCard({ title, value, hint, icon, accent = "#0F766E" }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        height: "100%",
        bgcolor: "background.paper",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={700}>
          {title}
        </Typography>
        {icon && (
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              color: accent,
              bgcolor: `${accent}18`,
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
      <Typography variant="h5" fontWeight={800}>
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </Paper>
  );
}
