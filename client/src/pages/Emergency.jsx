import { Box, Typography, Card, CardContent, Button, Stack, Alert } from "@mui/material";
import { PhoneInTalk, LocalHospital, SupportAgent, School, Nightlight, Psychology, WarningAmber } from "@mui/icons-material";
import PageHeader from "../components/PageHeader";
import { useNavigate } from "react-router-dom";

const contacts = [
  {
    title: "Campus Security",
    detail: "Call campus security for immediate on-campus help.",
    action: "Call 112",
    href: "tel:112",
    icon: <SupportAgent />,
  },
  {
    title: "Emergency Services",
    detail: "Use this if you or someone nearby is in immediate danger.",
    action: "Call 112",
    href: "tel:112",
    icon: <PhoneInTalk />,
  },
  {
    title: "Health Center",
    detail: "Campus clinic is typically open 9:00 AM to 5:00 PM on working days.",
    action: "Open Appointments",
    path: "/appointments",
    icon: <LocalHospital />,
  },
];

const resources = [
  {
    title: "Student counseling",
    detail: "Book a confidential conversation during weekday counseling hours, 10:00 AM to 4:00 PM.",
    action: "Book appointment",
    path: "/appointments",
    icon: <Psychology />,
  },
  {
    title: "Quiet study rooms",
    detail: "Use the library silent floor or department reading rooms when the hostel is noisy.",
    action: "Open dashboard",
    path: "/dashboard",
    icon: <School />,
  },
  {
    title: "Night support",
    detail: "If it is late and you feel unsafe, contact campus security or a trusted buddy now.",
    action: "Ask buddy",
    path: "/dashboard",
    icon: <Nightlight />,
  },
];

export default function Emergency() {
  const navigate = useNavigate();

  return (
    <Box sx={{ maxWidth: 800, mx: "auto" }}>
      <PageHeader
        title="Emergency help"
        subtitle="If you are in immediate danger, contact emergency services now. E-WELL cannot place calls for you."
        icon={<WarningAmber />}
      />

      <Alert severity="warning" sx={{ mb: 3 }}>
        If you are thinking about harming yourself, reach a trusted person or local emergency services immediately.
      </Alert>

      <Stack spacing={2} sx={{ mb: 4 }}>
        {contacts.map((contact) => (
          <Card key={contact.title} elevation={0} sx={{ borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
            <CardContent sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <Box sx={{ color: "error.main" }}>{contact.icon}</Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" fontWeight="bold">{contact.title}</Typography>
                <Typography color="text.secondary">{contact.detail}</Typography>
              </Box>
              {contact.href ? (
                <Button variant="contained" color="error" href={contact.href}>
                  {contact.action}
                </Button>
              ) : (
                <Button variant="contained" onClick={() => navigate(contact.path)}>
                  {contact.action}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Campus resources
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Counseling hours, clinic timing, and quieter places on campus.
      </Typography>
      <Stack spacing={2}>
        {resources.map((resource) => (
          <Card key={resource.title} elevation={0} sx={{ borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
            <CardContent sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <Box sx={{ color: "primary.main" }}>{resource.icon}</Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" fontWeight="bold">{resource.title}</Typography>
                <Typography color="text.secondary">{resource.detail}</Typography>
              </Box>
              <Button variant="outlined" onClick={() => navigate(resource.path)}>
                {resource.action}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
