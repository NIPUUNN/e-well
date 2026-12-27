import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import BrandMark from "../components/BrandMark";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 3, bgcolor: "background.default" }}>
      <Box sx={{ textAlign: "center", maxWidth: 420 }}>
        <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
          <BrandMark />
        </Box>
        <Typography variant="h4" gutterBottom>
          This page is not here
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Head back to your E-WELL home and continue today's check-ins.
        </Typography>
        <Button variant="contained" onClick={() => navigate("/dashboard")}>
          Back to home
        </Button>
      </Box>
    </Box>
  );
}
