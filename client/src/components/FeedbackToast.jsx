import { Alert, Snackbar } from "@mui/material";

export default function FeedbackToast({ open, message, severity = "success", onClose }) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={3200}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      sx={{ bottom: { xs: 88, md: 24 } }}
    >
      <Alert onClose={onClose} severity={severity} variant="filled" sx={{ width: "100%", borderRadius: 3 }}>
        {message}
      </Alert>
    </Snackbar>
  );
}
