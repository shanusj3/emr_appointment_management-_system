import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Box, Skeleton } from "@mui/material";
import { statusColor, type Appointment } from "../../lib/clinic-data";
import type { ReactNode } from "react";

export function SectionCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Paper>
      <Box sx={{ px: 2.5, py: 1.75, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid", borderColor: "divider" }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {action}
      </Box>
      {children}
    </Paper>
  );
}

export function AppointmentsTable({
  rows,
  loading = false,
  showDoctor = true,
  renderAction,
}: {
  rows: Appointment[];
  loading?: boolean;
  showDoctor?: boolean;
  renderAction?: (row: Appointment) => ReactNode;
}) {
  const colSpan = (showDoctor ? 1 : 0) + (renderAction ? 1 : 0) + 3;
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Patient</TableCell>
            {showDoctor && <TableCell>Doctor</TableCell>}
            <TableCell>Time</TableCell>
            <TableCell>Status</TableCell>
            {renderAction && <TableCell align="right">Action</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                </TableCell>
                {showDoctor && (
                  <TableCell>
                    <Skeleton variant="text" width="70%" />
                  </TableCell>
                )}
                <TableCell>
                  <Skeleton variant="text" width="50%" />
                </TableCell>
                <TableCell>
                  <Skeleton variant="rounded" width={80} height={24} />
                </TableCell>
                {renderAction && (
                  <TableCell align="right">
                    <Skeleton variant="rounded" width={80} height={32} sx={{ ml: "auto" }} />
                  </TableCell>
                )}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan}>
                <Typography sx={{ py: 2, textAlign: "center" }} color="text.secondary">
                  No appointments found.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {row.patient}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    MRN {row.mrn}
                  </Typography>
                </TableCell>
                {showDoctor && <TableCell>{row.doctor}</TableCell>}
                <TableCell>{row.time}</TableCell>
                <TableCell>
                  <Chip size="small" label={row.status} color={statusColor[row.status] ?? "default"} variant="outlined" />
                </TableCell>
                {renderAction && <TableCell align="right">{renderAction(row)}</TableCell>}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
