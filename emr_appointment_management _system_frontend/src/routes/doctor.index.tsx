import { createFileRoute } from "@tanstack/react-router";
import { Box, Button, Chip, Divider, Paper, Stack, Typography, CircularProgress } from "@mui/material";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import { AppLayout } from "../components/clinic/AppLayout";
import { CardGrid, StatCard } from "../components/clinic/StatCard";
import { SectionCard } from "../components/clinic/AppointmentsTable";
import { QuickActionsPanel } from "../components/clinic/QuickActions";
import { statusColor } from "../lib/clinic-data";
import { useAppointments } from "../hooks/useAppointments";
import { BACKEND_URL } from "../lib/utils";

export const Route = createFileRoute("/doctor/")({
  head: () => ({
    meta: [
      { title: "Doctor Dashboard — Clinicare" },
      { name: "description", content: "See the current patient, today's schedule and consultation status at a glance." },
    ],
  }),
  component: DoctorDashboard,
});

function DoctorDashboard() {
  const today = new Date().toISOString().split("T")[0];
  const { appointments, loading, refetch } = useAppointments({ date: today, limit: 100 });

  // Doctor API endpoint filters by current logged in doctor inherently via req.user
  const mine = appointments;
  
  const current = mine.find((a) => a.status === "Arrived" || (a.status as any) === "In Consultation") ?? mine[0];

  const handleAction = async (id: string, action: "arrive" | "complete") => {
    try {
      await fetch(`${BACKEND_URL}/api/v1/appointments/${id}/${action}`, {
        method: "POST",
        credentials: "include",
      });
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppLayout role="doctor" title="Dashboard">
      <Stack spacing={2.5}>
        <CardGrid columns={3}>
          <StatCard icon={<EventAvailableOutlinedIcon />} label="Today's Patients" value={mine.length} />
          <StatCard icon={<HourglassEmptyOutlinedIcon />} label="Waiting" value={mine.filter((a) => a.status === "Arrived").length} />
          <StatCard icon={<CheckCircleOutlineIcon />} label="Completed" value={mine.filter((a) => a.status === "Completed").length} />
        </CardGrid>

        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 300px" } }}>
          <Stack spacing={2.5}>
            {loading ? (
               <CircularProgress sx={{ m: 3 }} />
            ) : current ? (
              <Paper sx={{ p: 2.5 }}>
                <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
                  CURRENT PATIENT
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 1, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                  <Box>
                    <Typography variant="h6">{current.patient}</Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      MRN {current.mrn}
                    </Typography>
                  </Box>
                  <Chip size="small" variant="outlined" label={current.status} color={statusColor[current.status] ?? "default"} />
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      Appointment
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {current.time}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      Reason
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {current.reason}
                    </Typography>
                  </Box>
                </Box>
                {current.status !== "Completed" && (
                  <Button variant="contained" sx={{ mt: 2.5 }} onClick={() => handleAction(current.id, "complete")}>
                    Mark Completed
                  </Button>
                )}
              </Paper>
            ) : (
              <Paper sx={{ p: 2.5 }}>
                <Typography color="text.secondary">No active patients.</Typography>
              </Paper>
            )}

            <SectionCard title="Today's Schedule">
              {loading ? (
                <CircularProgress sx={{ m: 3 }} />
              ) : mine.length === 0 ? (
                <Typography sx={{ m: 3, color: "text.secondary" }}>No appointments scheduled for today.</Typography>
              ) : (
                <Stack divider={<Divider />}>
                  {mine.map((a) => (
                    <Stack key={a.id} direction="row" spacing={2} sx={{ px: 2.5, py: 1.5, alignItems: "center", justifyContent: "space-between" }}>
                      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, width: 68 }}>
                          {a.time}
                        </Typography>
                        <Typography variant="body2">{a.patient}</Typography>
                      </Stack>
                      <Chip size="small" variant="outlined" label={a.status} color={statusColor[a.status] ?? "default"} />
                    </Stack>
                  ))}
                </Stack>
              )}
            </SectionCard>
          </Stack>

          <QuickActionsPanel
            actions={[
              ...(current && current.status !== "Completed" ? [{
                id: "mark-completed",
                label: "Mark Completed",
                variant: "contained" as const,
                onClick: () => handleAction(current.id, "complete")
              }] : []),
              { id: "view-schedule", label: "View Schedule", to: "/doctor/appointments" },
            ]}
          />

        </Box>
      </Stack>
    </AppLayout>
  );
}
