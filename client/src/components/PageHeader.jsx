import { Box, Typography } from "@mui/material";

export default function PageHeader({ title, subtitle, icon }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
      {icon && (
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 3,
            display: "grid",
            placeItems: "center",
            bgcolor: "rgba(15, 118, 110, 0.12)",
            color: "primary.main",
          }}
        >
          {icon}
        </Box>
      )}
      <Box>
        <Typography variant="h4">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
