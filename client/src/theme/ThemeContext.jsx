import React, { createContext, useState, useMemo, useContext } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const ThemeContext = createContext();

export const useThemeContext = () => useContext(ThemeContext);

export const CustomThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => localStorage.getItem("ewell_theme") || "light");

  const toggleColorMode = () => {
    setMode((prevMode) => {
      const nextMode = prevMode === "light" ? "dark" : "light";
      localStorage.setItem("ewell_theme", nextMode);
      return nextMode;
    });
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "light"
            ? {
                primary: { main: "#0F766E", dark: "#115E59", light: "#5EEAD4" },
                secondary: { main: "#D97706" },
                success: { main: "#15803D" },
                background: { default: "#F3F7F4", paper: "#FFFFFF" },
                text: { primary: "#16332E", secondary: "#5B726C" },
                divider: "#D7E4DE",
              }
            : {
                primary: { main: "#5EEAD4", dark: "#2DD4BF", light: "#99F6E4" },
                secondary: { main: "#FBBF24" },
                background: { default: "#0B1F1C", paper: "#12302B" },
                text: { primary: "#ECFDF8", secondary: "#A7C4BC" },
                divider: "#23443E",
              }),
        },
        shape: { borderRadius: 18 },
        typography: {
          fontFamily: "'Nunito', 'Plus Jakarta Sans', sans-serif",
          h3: { fontFamily: "'Fraunces', serif", fontWeight: 600 },
          h4: { fontFamily: "'Fraunces', serif", fontWeight: 600 },
          h5: { fontWeight: 700 },
          h6: { fontWeight: 700 },
          button: { textTransform: "none", fontWeight: 700 },
        },
        components: {
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 999,
                paddingInline: 18,
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 22,
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ toggleColorMode, mode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
