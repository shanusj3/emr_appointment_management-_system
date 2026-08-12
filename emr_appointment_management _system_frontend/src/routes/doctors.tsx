import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Button,
  Chip,
  Paper,
  Skeleton,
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
import { AppLayout } from "../components/clinic/AppLayout";
import { AddDoctorForm } from "../components/clinic/AddDoctorForm";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { useDoctors } from "../hooks/useDoctors";

export const Route = createFileRoute("/doctors")({
  head: () => ({
    meta: [
      { title: "Doctors — Clinicare" },
      { name: "description", content: "View and manage the clinic's doctors, specialties and daily appointment load." },
      { property: "og:title", content: "Doctors — Clinicare" },
      { property: "og:description", content: "View and manage the clinic's doctors, specialties and daily appointment load." },
    ],
  }),
  component: DoctorsPage,
});

function DoctorTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton variant="text" width={140} /></TableCell>
          <TableCell><Skeleton variant="text" width={110} /></TableCell>
          <TableCell><Skeleton variant="text" width={60} /></TableCell>
          <TableCell><Skeleton variant="rounded" width={120} height={22} /></TableCell>
          <TableCell align="right"><Skeleton variant="rounded" width={50} height={26} sx={{ ml: "auto" }} /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

function DoctorsPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { doctors, meta, refetch, loading, error } = useDoctors({ page, limit });

  useEffect(() => {
    if (meta.totalPages > 0 && page > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [meta.totalPages, page]);

  const addButton = (
    <Button
      variant="contained"
      size="small"
      startIcon={<AddOutlinedIcon />}
      onClick={() => setAddOpen(true)}
    >
      Add Doctor
    </Button>
  );

  return (
    <AppLayout role="admin" title="Doctors" headerAction={addButton}>
      <Paper>
        <Stack direction="row" sx={{ px: 2.5, py: 1.75, alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            All Doctors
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
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <DoctorTableSkeleton />
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="error" variant="body2" sx={{ p: 1 }}>{error}</Typography>
                  </TableCell>
                </TableRow>
              ) : doctors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="text.secondary" variant="body2" sx={{ p: 1, textAlign: "center" }}>
                      No doctors found. Add one to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                doctors.map((d) => (
                  <TableRow key={d.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{d.name}</TableCell>
                    <TableCell>{d.specialty}</TableCell>
                    <TableCell>{d.room}</TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={`${d.today} appointments`} />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        component={Link}
                        to="/doctors/$doctorId"
                        params={{ doctorId: d.id }}
                        size="small"
                        variant="text"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <DataTablePagination
          meta={meta}
          onPageChange={setPage}
          onRowsPerPageChange={setLimit}
        />
      </Paper>

      <AddDoctorForm open={addOpen} onClose={() => setAddOpen(false)} onSuccess={refetch} />
    </AppLayout>
  );
}
