import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button, CircularProgress, Typography } from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";
import { AppointmentsTable, SectionCard } from "../components/clinic/AppointmentsTable";
import { NewAppointmentForm } from "../components/clinic/NewAppointmentForm";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { useAppointments } from "../hooks/useAppointments";
import { BACKEND_URL } from "../lib/utils";
import { Stack } from "@mui/material";

const today = new Date().toISOString().split("T")[0] ?? "";

export const Route = createFileRoute("/reception/appointments")({
  head: () => ({
    meta: [
      { title: "Reception Appointments — Clinicare" },
      { name: "description", content: "Book, edit and check in today's clinic appointments from the front desk." },
      { property: "og:title", content: "Reception Appointments — Clinicare" },
      { property: "og:description", content: "Book, edit and check in today's clinic appointments from the front desk." },
    ],
  }),
  component: ReceptionAppointments,
});

function ReceptionAppointments() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { appointments, meta, loading, error, refetch } = useAppointments({
    page,
    limit,
    date: today,
  });

  const handleAction = async (id: string, action: "arrive" | "cancel") => {
    if (action === "cancel" && !confirm("Are you sure you want to cancel this appointment?")) return;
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
    <AppLayout role="reception" title="Appointments">
      <SectionCard
        title="Today's Appointments"
        action={
          <Button size="small" variant="contained" onClick={() => setDialogOpen(true)}>
            New Appointment
          </Button>
        }
      >
        {error ? (
          <Typography color="error" sx={{ p: 2 }}>
            {error}
          </Typography>
        ) : (
          <>
            <AppointmentsTable
              rows={appointments}
              loading={loading}
              renderAction={(row) => (
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  {row.status === "Scheduled" && (
                    <Button size="small" variant="contained" onClick={() => handleAction(row.id, "arrive")}>
                      Check In
                    </Button>
                  )}
                  {row.status !== "Completed" && row.status !== "Cancelled" && (
                    <Button size="small" variant="outlined" color="error" onClick={() => handleAction(row.id, "cancel")}>
                      Cancel
                    </Button>
                  )}
                </Stack>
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

      <NewAppointmentForm
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={refetch}
      />
    </AppLayout>
  );
}
