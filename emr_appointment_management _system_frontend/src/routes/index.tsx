import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { AppLayout } from "../components/clinic/AppLayout";
import { AddDoctorForm } from "../components/clinic/AddDoctorForm";
import { CardGrid, StatCard } from "../components/clinic/StatCard";
import { counts } from "../lib/clinic-data";
import { useDoctors } from "../hooks/useDoctors";
import { useAppointments } from "../hooks/useAppointments";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Clinicare" },
      { name: "description", content: "Super admin dashboard overview of doctors, appointments and clinic activity." },
      { property: "og:title", content: "Dashboard — Clinicare" },
      { property: "og:description", content: "Super admin dashboard overview of doctors, appointments and clinic activity." },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const [addOpen, setAddOpen] = useState(false);
  const { doctors, refetch } = useDoctors();
  const today = new Date().toISOString().split("T")[0];
  const { appointments } = useAppointments({ date: today, limit: 500 });
  const todayCount = appointments.length;
  const waitingCount = appointments.filter((a) => a.status === "Arrived").length;
  const completedCount = appointments.filter((a) => a.status === "Completed").length;

  return (
    <AppLayout role="admin" title="Dashboard">
      <Stack spacing={2.5}>
        <CardGrid columns={4}>
          <StatCard icon={<PeopleAltOutlinedIcon />} label="Total Doctors" value={doctors.length} />
          <StatCard icon={<EventAvailableOutlinedIcon />} label="Appointments Today" value={todayCount} />
          <StatCard icon={<HourglassEmptyOutlinedIcon />} label="Waiting Patients" value={waitingCount} />
          <StatCard icon={<CheckCircleOutlineOutlinedIcon />} label="Completed Today" value={completedCount} />
        </CardGrid>

        <Paper>
          <Stack
            direction="row"
            sx={{
              px: 2.5,
              py: 1.75,
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Doctors Overview
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddOutlinedIcon />}
              onClick={() => setAddOpen(true)}
            >
              Add Doctor
            </Button>
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Specialty</TableCell>
                  <TableCell>Room</TableCell>
                  <TableCell>Today</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {doctors.map((d) => (
                  <TableRow key={d.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{d.name}</TableCell>
                    <TableCell>{d.specialty}</TableCell>
                    <TableCell>{d.room}</TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={`${d.today} appointments`} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Stack>

      <AddDoctorForm open={addOpen} onClose={() => setAddOpen(false)} onSuccess={refetch} />
    </AppLayout>
  );
}
