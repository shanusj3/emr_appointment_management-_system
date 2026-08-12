import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Button,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Paper,
} from "@mui/material";
import { AppLayout } from "../components/clinic/AppLayout";
import { NewPatientForm } from "../components/clinic/NewPatientForm";
import { DataTablePagination } from "../components/clinic/DataTablePagination";
import { usePatients } from "../hooks/usePatients";

export const Route = createFileRoute("/reception/patients")({
  head: () => ({
    meta: [
      { title: "Patients — Clinicare" },
      { name: "description", content: "Search patient records by name or MRN and register new patients." },
      { property: "og:title", content: "Patients — Clinicare" },
      { property: "og:description", content: "Search patient records by name or MRN and register new patients." },
    ],
  }),
  component: PatientsPage,
});

function PatientsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { patients, meta, loading, error } = usePatients({ page, limit, search });

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <AppLayout role="reception" title="Patients">
      <Paper>
        <Stack
          direction="row"
          spacing={2}
          sx={{ px: 2.5, py: 1.75, alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid", borderColor: "divider" }}
        >
          <TextField
            size="small"
            placeholder="Search by name or MRN"
            sx={{ maxWidth: 280, flexGrow: 1 }}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button size="small" variant="contained" onClick={() => setDialogOpen(true)}>
            New Patient
          </Button>
        </Stack>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>MRN</TableCell>
                <TableCell>Mobile</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} sx={{ textAlign: "center", py: 3 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography color="error" variant="body2">{error}</Typography>
                  </TableCell>
                </TableRow>
              ) : patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography color="text.secondary" variant="body2" sx={{ py: 2, textAlign: "center" }}>
                      No patients found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {p.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{p.mrn}</TableCell>
                    <TableCell>{p.mobile}</TableCell>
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

      <NewPatientForm open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </AppLayout>
  );
}
