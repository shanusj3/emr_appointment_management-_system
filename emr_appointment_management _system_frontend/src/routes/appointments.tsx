import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircularProgress, Typography, TableRow, TableCell } from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";
import { AppointmentsTable, SectionCard } from "../components/clinic/AppointmentsTable";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { useAppointments } from "../hooks/useAppointments";

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "Appointments — Clinicare" },
      { name: "description", content: "Full list of clinic appointments with patient, doctor, time and status." },
    ],
  }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { appointments, meta, loading, error } = useAppointments({ page, limit });

  return (
    <AppLayout role="admin" title="Appointments">
      <SectionCard title="All Appointments">
        {error ? (
          <Typography color="error" sx={{ m: 3 }}>{error}</Typography>
        ) : (
          <>
            <AppointmentsTable rows={appointments} showDoctor={true} loading={loading} />
            <DataTablePagination
              meta={meta}
              onPageChange={setPage}
              onRowsPerPageChange={setLimit}
            />
          </>
        )}
      </SectionCard>
    </AppLayout>
  );
}
