import { NavLink, Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import Sidebar from "../components/Sidebar";
import { navItems } from "../components/navItems";
import Navbar from "../components/Navbar";

function MainLayout() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F8FAFC" }}>
      <Sidebar />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: { xs: 0, md: "260px" },
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          minWidth: 0,
        }}
      >
        <Navbar />

        <Box
          sx={{
            p: { xs: 2, md: 4 },
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              gap: 1,
              overflowX: "auto",
              mb: 2,
              pb: 0.5,
            }}
          >
            {navItems.map((item) => (
              <NavLink key={item.path} to={item.path} style={{ textDecoration: "none" }}>
                {({ isActive }) => (
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 999,
                      whiteSpace: "nowrap",
                      fontSize: 13,
                      fontWeight: 600,
                      bgcolor: isActive ? "#2563EB" : "#E2E8F0",
                      color: isActive ? "#fff" : "#1E293B",
                    }}
                  >
                    {item.text}
                  </Box>
                )}
              </NavLink>
            ))}
          </Box>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default MainLayout;