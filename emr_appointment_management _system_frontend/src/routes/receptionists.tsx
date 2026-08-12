import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import { AppLayout } from "../components/clinic/AppLayout";
import { useReceptionists, createReceptionist, deleteReceptionist } from "../hooks/useReceptionists";

export const Route = createFileRoute("/receptionists")({
  head: () => ({
    meta: [
      { title: "Receptionists — Clinicare" },
      { name: "description", content: "Manage receptionist staff accounts for the clinic." },
    ],
  }),
  component: ReceptionistsPage,
});

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <Stack direction="row" sx={{ alignItems: "center" }} spacing={1.5}>
              <Skeleton variant="circular" width={32} height={32} />
              <Skeleton variant="text" width={130} />
            </Stack>
          </TableCell>
          <TableCell><Skeleton variant="text" width={180} /></TableCell>
          <TableCell><Skeleton variant="text" width={110} /></TableCell>
          <TableCell><Skeleton variant="rounded" width={90} height={22} /></TableCell>
          <TableCell align="right"><Skeleton variant="circular" width={30} height={30} sx={{ ml: "auto" }} /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

function AddReceptionistDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("Name, email and password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await createReceptionist(form);
      onSuccess();
      onClose();
      setForm({ name: "", email: "", phone: "", password: "" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <PersonAddAltIcon color="primary" />
        Add Receptionist
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField label="Full Name" value={form.name} onChange={handleChange("name")} size="small" fullWidth required />
          <TextField label="Email" type="email" value={form.email} onChange={handleChange("email")} size="small" fullWidth required />
          <TextField label="Phone" value={form.phone} onChange={handleChange("phone")} size="small" fullWidth />
          <TextField label="Password" type="password" value={form.password} onChange={handleChange("password")} size="small" fullWidth required />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? "Creating…" : "Create Account"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ReceptionistsPage() {
  const { receptionists, loading, error, refetch } = useReceptionists();
  const [addOpen, setAddOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; severity: "success" | "error" } | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove ${name} as a receptionist?`)) return;
    setDeleting(id);
    try {
      await deleteReceptionist(id);
      setToast({ msg: `${name} removed successfully.`, severity: "success" });
      refetch();
    } catch (err: any) {
      setToast({ msg: err.message || "Failed to delete.", severity: "error" });
    } finally {
      setDeleting(null);
    }
  };

  const addButton = (
    <Button variant="contained" size="small" startIcon={<AddOutlinedIcon />} onClick={() => setAddOpen(true)}>
      Add Receptionist
    </Button>
  );

  return (
    <AppLayout role="admin" title="Receptionists" headerAction={addButton}>
      <Paper>
        <Stack
          direction="row"
          sx={{ px: 2.5, py: 1.75, alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Staff Accounts
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Receptionists can log in to manage appointments and patients.
            </Typography>
          </Box>
          <Button variant="contained" size="small" startIcon={<AddOutlinedIcon />} onClick={() => setAddOpen(true)}>
            Add Receptionist
          </Button>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableSkeleton />
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Alert severity="error" sx={{ m: 1 }}>{error}</Alert>
                  </TableCell>
                </TableRow>
              ) : receptionists.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="text.secondary" variant="body2" sx={{ py: 4, textAlign: "center" }}>
                      No receptionist accounts yet. Add one to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                receptionists.map((r) => (
                  <TableRow key={r._id} hover>
                    <TableCell>
                      <Stack direction="row" sx={{ alignItems: "center" }} spacing={1.5}>
                        <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: "primary.main" }}>
                          {r.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell>{r.phone || "—"}</TableCell>
                    <TableCell>
                      <Chip label="Receptionist" size="small" color="info" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Remove account">
                        <IconButton
                          size="small"
                          color="error"
                          disabled={deleting === r._id}
                          onClick={() => handleDelete(r._id, r.name)}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <AddReceptionistDialog open={addOpen} onClose={() => setAddOpen(false)} onSuccess={refetch} />

      <Snackbar
        open={!!toast}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={toast?.severity} variant="filled" onClose={() => setToast(null)}>
          {toast?.msg}
        </Alert>
      </Snackbar>
    </AppLayout>
  );
}
