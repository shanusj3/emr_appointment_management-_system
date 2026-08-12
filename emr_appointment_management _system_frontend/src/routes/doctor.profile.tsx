import { createFileRoute } from "@tanstack/react-router";
import { Avatar, Divider, Paper, Stack, TextField, Typography } from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";

export const Route = createFileRoute("/doctor/profile")({
  head: () => ({
    meta: [
      { title: "Doctor Profile — Clinicare" },
      { name: "description", content: "Update your specialty, consulting room and contact details." },
      { property: "og:title", content: "Doctor Profile — Clinicare" },
      { property: "og:description", content: "Update your specialty, consulting room and contact details." },
    ],
  }),
  component: DoctorProfile,
});

function DoctorProfile() {
  return (
    <AppLayout role="doctor" title="Profile">
      <Paper sx={{ p: 2.5, maxWidth: 560 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: "secondary.main" }}>S</Avatar>
          <Stack>
            <Typography variant="h6">Dr Sarah Lin</Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              General Medicine · Room A-2
            </Typography>
          </Stack>
        </Stack>
        <Divider sx={{ my: 2.5 }} />
        <Stack spacing={2}>
          <TextField size="small" label="Full name" defaultValue="Sarah Lin" fullWidth />
          <TextField size="small" label="Specialty" defaultValue="General Medicine" fullWidth />
          <TextField size="small" label="Consulting room" defaultValue="A-2" fullWidth />
          <TextField size="small" label="Email" defaultValue="sarah.lin@clinicare.health" fullWidth />
        </Stack>
      </Paper>
    </AppLayout>
  );
}
