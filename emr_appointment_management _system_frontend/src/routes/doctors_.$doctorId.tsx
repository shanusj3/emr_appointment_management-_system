import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "../components/clinic/AppLayout";
import { useDoctor } from "../hooks/useDoctors";
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LockResetIcon from "@mui/icons-material/LockReset";
import { EditScheduleForm } from "../components/clinic/EditScheduleForm";
import { ResetPasswordModal } from "../components/clinic/ResetPasswordModal";
import { useState } from "react";

export const Route = createFileRoute("/doctors_/$doctorId")({
  component: DoctorDetailsPage,
});

const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function DoctorDetailsSkeleton() {
  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={1}>
          <Skeleton variant="text" width={200} height={36} />
          <Skeleton variant="text" width={160} height={24} />
          <Skeleton variant="text" width={220} height={20} />
          <Skeleton variant="text" width={180} height={20} />
        </Stack>
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Skeleton variant="text" width={140} height={32} sx={{ mb: 1 }} />
        <Divider sx={{ mb: 2 }} />
        {ALL_DAYS.map((d) => (
          <Stack key={d} direction="row" alignItems="center" spacing={3} sx={{ py: 1 }}>
            <Skeleton variant="text" width={90} height={24} />
            <Skeleton variant="rounded" width={110} height={26} />
          </Stack>
        ))}
      </Paper>
    </Stack>
  );
}

function DoctorDetailsPage() {
  const { doctorId } = Route.useParams();
  const { doctor, loading, error, refetch } = useDoctor(doctorId);
  const [editOpen, setEditOpen] = useState(false);
  const [resetPwOpen, setResetPwOpen] = useState(false);


  if (!loading && (error || !doctor)) {
    return (
      <AppLayout role="admin" title="Doctor Details">
        <Typography color="error" sx={{ p: 3 }}>
          {error || "Doctor not found."}
        </Typography>
      </AppLayout>
    );
  }

  return (
    <AppLayout role="admin" title={doctor?.name || "Doctor Details"}>
      {loading ? (
        <DoctorDetailsSkeleton />
      ) : (
        <Stack spacing={3}>
          <Paper sx={{ p: 3 }}>
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
              <Stack spacing={0.5} sx={{ flex: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {doctor!.name}
                </Typography>
                <Typography variant="body1" sx={{ color: "text.secondary", mb: 1 }}>
                  {doctor!.specialty} · Room {doctor!.room}
                </Typography>
                {doctor!.email && (
                  <Typography variant="body2">
                    <strong>Email:</strong> {doctor!.email}
                  </Typography>
                )}
                {doctor!.phone && (
                  <Typography variant="body2">
                    <strong>Phone:</strong> {doctor!.phone}
                  </Typography>
                )}
                {doctor!.qualification && (
                  <Typography variant="body2">
                    <strong>Qualification:</strong> {doctor!.qualification}
                  </Typography>
                )}
                {doctor!.experience !== undefined && (
                  <Typography variant="body2">
                    <strong>Experience:</strong> {doctor!.experience} years
                  </Typography>
                )}
              </Stack>
              <Stack direction="row" spacing={1} sx={{ ml: 2, flexShrink: 0, alignSelf: "flex-start", mt: 0.5 }}>
                <Button
                  startIcon={<LockResetIcon sx={{ fontSize: 15 }} />}
                  variant="outlined"
                  size="small"
                  onClick={() => setResetPwOpen(true)}
                  sx={{ fontSize: 12, px: 1.5, py: 0.5, textTransform: "none" }}
                >
                  Reset Password
                </Button>
                <Button
                  startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                  variant="contained"
                  size="small"
                  onClick={() => setEditOpen(true)}
                  sx={{ fontSize: 12, px: 1.5, py: 0.5, textTransform: "none" }}
                >
                  Edit Schedule
                </Button>
              </Stack>
            </Stack>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Weekly Schedule
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={0}>
              {ALL_DAYS.map((day, i) => {
                const isWorking = doctor!.workingDays?.includes(day);
                const sessionTiming =
                  doctor!.sessionTimings?.find((t) => t.day === day) ||
                  (isWorking ? doctor!.sessionTimings?.[0] : null);
                return (
                  <Box key={day}>
                    <Stack direction="row" alignItems="center" spacing={3} sx={{ py: 1.25 }}>
                      <Typography sx={{ width: 100, fontWeight: 500 }}>{day}</Typography>
                      {isWorking && sessionTiming ? (
                        <Chip
                          label={`${sessionTiming.start} – ${sessionTiming.end}`}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Off
                        </Typography>
                      )}
                    </Stack>
                    {i < ALL_DAYS.length - 1 && <Divider />}
                  </Box>
                );
              })}
            </Stack>
          </Paper>
        </Stack>
      )}

      <EditScheduleForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        doctor={doctor ?? null}
        onSuccess={refetch}
      />

      <ResetPasswordModal
        open={resetPwOpen}
        doctorId={doctorId}
        doctorName={doctor?.name || ""}
        onClose={() => setResetPwOpen(false)}
      />
    </AppLayout>
  );
}
