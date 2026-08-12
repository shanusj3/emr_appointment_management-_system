import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button, CircularProgress, Typography } from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";
import { AppointmentsTable, SectionCard } from "../components/clinic/AppointmentsTable";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { useAppointments } from "../hooks/useAppointments";
import { BACKEND_URL } from "../lib/utils";

export const Route = createFileRoute("/doctor/appointments")({
  head: () => ({
    meta: [
      { title: "My Appointments — Clinicare" },
      { name: "description", content: "The doctor's own appointment list for today with patient status." },
    ],
  }),
  component: DoctorAppointments,
});

function DoctorAppointments() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const today = new Date().toISOString().split("T")[0];

  const { appointments, meta, loading, error, refetch } = useAppointments({
    page,
    limit,
    date: today,
  });

  const handleComplete = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/v1/appointments/${id}/complete`, {
        method: "POST",
        credentials: "include",
      });
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppLayout role="doctor" title="My Appointments">
      <SectionCard title="Today">
        {error ? (
          <Typography color="error" sx={{ p: 2 }}>
            {error}
          </Typography>
        ) : (
          <>
            <AppointmentsTable
              rows={appointments}
              loading={loading}
              showDoctor={false}
              renderAction={(row) => (
                <Button 
                  size="small" 
                  variant="outlined" 
                  disabled={row.status === "Completed" || row.status === "Cancelled"}
                  onClick={() => handleComplete(row.id)}
                >
                  {row.status === "Completed" ? "Done" : "Mark Complete"}
                </Button>
              )}
            />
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
