import { createFileRoute } from "@tanstack/react-router";
import { Box, Button, Chip, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { AppLayout } from "../components/clinic/AppLayout";
import { useDoctors, type Doctor } from "../hooks/useDoctors";
import { EditScheduleForm } from "../components/clinic/EditScheduleForm";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

export const Route = createFileRoute("/schedules")({
  head: () => ({
    meta: [
      { title: "Schedules — Clinicare" },
      { name: "description", content: "Set weekly clinic hours and consulting slots for each doctor." },
      { property: "og:title", content: "Schedules — Clinicare" },
      { property: "og:description", content: "Set weekly clinic hours and consulting slots for each doctor." },
    ],
  }),
  component: SchedulesPage,
});

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function ScheduleCardSkeleton() {
  return (
    <Paper sx={{ p: 2.25 }}>
      <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between", mb: 1.5 }}>
        <Box>
          <Skeleton variant="text" width={160} height={24} />
          <Skeleton variant="text" width={130} height={18} />
        </Box>
        <Skeleton variant="rounded" width={120} height={32} />
      </Stack>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {DAYS.map((d) => <Skeleton key={d} variant="rounded" width={90} height={24} />)}
      </Box>
    </Paper>
  );
}

function SchedulesPage() {
  const { doctors, loading, refetch } = useDoctors();
  const [editOpen, setEditOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const handleEditClick = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setEditOpen(true);
  };

  return (
    <AppLayout role="admin" title="Schedules">
      <Stack spacing={2}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <ScheduleCardSkeleton key={i} />)
          : doctors.map((d) => (
              <Paper key={d.id} sx={{ p: 2.25 }}>
                <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {d.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      {d.specialty} · Room {d.room}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    startIcon={<EditOutlinedIcon />}
                    variant="outlined"
                    onClick={() => handleEditClick(d)}
                  >
                    Edit Schedule
                  </Button>
                </Stack>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
                  {DAYS.map((day) => {
                    const isWorking = d.workingDays?.includes(day);
                    const sessionTiming = d.sessionTimings?.find((t) => t.day === day) || d.sessionTimings?.[0];
                    const timeLabel = isWorking && sessionTiming ? `${sessionTiming.start} – ${sessionTiming.end}` : "Off";
                    return (
                      <Chip
                        key={day}
                        size="small"
                        label={`${day.slice(0, 3)} · ${timeLabel}`}
                        color={isWorking ? "primary" : "default"}
                        variant="outlined"
                      />
                    );
                  })}
                </Box>
              </Paper>
            ))}
      </Stack>
      <EditScheduleForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        doctor={selectedDoctor}
        onSuccess={refetch}
      />
    </AppLayout>
  );
}
