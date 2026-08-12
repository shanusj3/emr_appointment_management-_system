import { createTheme } from "@mui/material/styles";

export const clinicTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0f766e" },
    secondary: { main: "#1e3a5f" },
    background: { default: "#f6f8f8", paper: "#ffffff" },
    text: { primary: "#16241f", secondary: "#5f6f6b" },
    divider: "#e3e9e8",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
    h6: { fontWeight: 600, letterSpacing: "-0.01em" },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", border: "1px solid #e3e9e8" },
      },
      defaultProps: { elevation: 0 },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 600, color: "#5f6f6b", fontSize: 13 },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingTop: "6px",
          paddingBottom: "6px",
          paddingLeft: "16px",
          paddingRight: "16px",
        },
        sizeSmall: {
          paddingTop: "4px",
          paddingBottom: "4px",
          paddingLeft: "12px",
          paddingRight: "12px",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
  },
});

