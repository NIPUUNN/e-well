import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0F766E",
    },
    secondary: {
      main: "#D97706",
    },
    background: {
      default: "#F3F7F4",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#16332E",
      secondary: "#5B726C",
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: "'Nunito', sans-serif",
    h4: {
      fontFamily: "'Fraunces', serif",
      fontWeight: 600,
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 700,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
});

export default theme;
