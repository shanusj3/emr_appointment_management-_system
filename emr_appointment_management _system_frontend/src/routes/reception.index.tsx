import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Box, Button, Chip, Divider, Stack, Typography, CircularProgress } from "@mui/material";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import HowToRegOutlinedIcon from "@mui/icons-material/HowToRegOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { AppLayout } from "../components/clinic/AppLayout";
import { CardGrid, StatCard } from "../components/clinic/StatCard";
import { SectionCard } from "../components/clinic/AppointmentsTable";
import { QuickActionsPanel } from "../components/clinic/QuickActions";
import { statusColor } from "../lib/clinic-data";
import { useAppointments } from "../hooks/useAppointments";
import { BACKEND_URL } from "../lib/utils";

export const Route = createFileRoute("/reception/")({
  head: () => ({
    meta: [
      { title: "Reception Dashboard — Clinicare" },
      { name: "description", content: "Today's patient queue, check-in and appointment booking for the front desk." },
    ],
  }),
  component: ReceptionDashboard,
});

function ReceptionDashboard() {
  const today = new Date().toISOString().split("T")[0];
  const { appointments, loading, refetch } = useAppointments({ date: today, limit: 100 });

  const queue = appointments.filter((a) => a.status !== "Completed" && a.status !== "Cancelled");
  const arrivedCount = appointments.filter((a) => a.status === "Arrived").length;
  const waitingCount = appointments.filter((a) => a.status === "Arrived" || (a.status as any) === "Waiting").length;

  const handleCheckIn = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/v1/appointments/${id}/arrive`, {
        method: "POST",
        credentials: "include",
      });
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppLayout role="reception" title="Dashboard">
      <Stack spacing={2.5}>
        <CardGrid columns={3}>
          <StatCard icon={<EventAvailableOutlinedIcon />} label="Appointments Today" value={appointments.length} />
          <StatCard icon={<HourglassEmptyOutlinedIcon />} label="Waiting Patients" value={waitingCount} />
          <StatCard icon={<HowToRegOutlinedIcon />} label="Arrived Patients" value={arrivedCount} />
        </CardGrid>

        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 300px" } }}>
          <SectionCard title="Today's Queue">
            {loading ? (
              <CircularProgress sx={{ m: 3 }} />
            ) : queue.length === 0 ? (
              <Typography sx={{ m: 3, color: "text.secondary" }}>No appointments in queue.</Typography>
            ) : (
              <Stack divider={<Divider />}>
                {queue.map((a) => (
                  <Stack
                    key={a.id}
                    direction="row"
                    spacing={2}
                    sx={{ px: 2.5, py: 1.75, alignItems: "center", justifyContent: "space-between" }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {a.patient}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        {a.time} · {a.doctor}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Chip size="small" variant="outlined" label={a.status} color={statusColor[a.status] ?? "default"} />
                      {a.status === "Scheduled" && (
                        <Button size="small" variant="contained" onClick={() => handleCheckIn(a.id)}>
                          Check In
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </SectionCard>

          <QuickActionsPanel
            actions={[
              {
                id: "new-appointment",
                label: "New Appointment",
                variant: "contained",
                icon: <AddOutlinedIcon />,
              },
              {
                id: "new-patient",
                label: "New Patient",
                icon: <PersonAddAltOutlinedIcon />,
              },
              { id: "search-patient", label: "Search Patient", icon: <SearchOutlinedIcon />, to: "/reception/patients" },
            ]}
          />
        </Box>
      </Stack>
    </AppLayout>
  );
}
