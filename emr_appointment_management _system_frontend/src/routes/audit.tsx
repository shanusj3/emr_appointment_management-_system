import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Chip, Skeleton } from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";
import { SectionCard } from "../components/clinic/AppointmentsTable";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { useAudit } from "../hooks/useAudit";

export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "Audit Logs — Clinicare" },
      { name: "description", content: "System audit logs and user activity tracking." },
    ],
  }),
  component: AuditPage,
});

function AuditPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const { logs, meta, loading, error } = useAudit({ page, limit });

  return (
    <AppLayout role="admin" title="Audit Logs">
      <SectionCard title="System Activity Logs">
        {error ? (
          <Typography color="error" sx={{ m: 3 }}>{error}</Typography>
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Entity</TableCell>
                    <TableCell>Description</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton variant="text" width="90%" /></TableCell>
                        <TableCell>
                          <Skeleton variant="text" width="70%" />
                          <Skeleton variant="text" width="50%" />
                        </TableCell>
                        <TableCell><Skeleton variant="rounded" width={80} height={24} /></TableCell>
                        <TableCell><Skeleton variant="text" width="60%" /></TableCell>
                        <TableCell><Skeleton variant="text" width="100%" /></TableCell>
                      </TableRow>
                    ))
                  ) : logs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography sx={{ py: 2, textAlign: "center" }} color="text.secondary">
                          No audit logs found.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell>
                          <Typography variant="body2">{new Date(log.createdAt).toLocaleString()}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{log.userName}</Typography>
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>{log.userRole}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={log.action} variant="outlined" />
                        </TableCell>
                        <TableCell>{log.entity}</TableCell>
                        <TableCell>
                          <Typography variant="body2">{log.description}</Typography>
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
          </>
        )}
      </SectionCard>
    </AppLayout>
  );
}
