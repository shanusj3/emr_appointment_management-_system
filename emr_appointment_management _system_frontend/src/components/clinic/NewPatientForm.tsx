import { useState } from "react";
import {
  Alert,
  Grid,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import BloodtypeOutlinedIcon from "@mui/icons-material/BloodtypeOutlined";
import { FormDialog } from "./FormDialog";
import { BACKEND_URL } from "../../lib/utils";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = ["Male", "Female", "Other"];

interface Form {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  emergencyContact: string;
  emergencyPhone: string;
  emergencyRelation: string;
  allergies: string;
}

const EMPTY: Form = {
  firstName: "",
  lastName: "",
  dob: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  bloodGroup: "",
  emergencyContact: "",
  emergencyPhone: "",
  emergencyRelation: "",
  allergies: "",
};

interface NewPatientFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (patient: { id: string; mrn: string; name: string }) => void;
}

export function NewPatientForm({ open, onClose, onSuccess }: NewPatientFormProps) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = (): boolean => {
    const errs: Partial<Form> = {};
    if (!form.firstName.trim()) errs.firstName = "Required";
    if (!form.lastName.trim()) errs.lastName = "Required";
    if (!form.dob) errs.dob = "Required";
    if (!form.gender) errs.gender = "Required";
    if (!form.phone.trim()) errs.phone = "Required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Invalid email";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        name: `${form.firstName.trim()} ${form.lastName.trim()}`,
        mobile: form.phone.trim(),
        email: form.email.trim() || undefined,
        gender: form.gender || undefined,
        dateOfBirth: form.dob || undefined,
        bloodGroup: form.bloodGroup || undefined,
        address: form.address.trim() || undefined,
        allergies: form.allergies
          ? form.allergies.split(",").map((a) => a.trim()).filter(Boolean)
          : undefined,
        emergencyContactName: form.emergencyContact.trim() || undefined,
        emergencyContactPhone: form.emergencyPhone.trim() || undefined,
        emergencyContactRelation: form.emergencyRelation.trim() || undefined,
      };

      const res = await fetch(`${BACKEND_URL}/api/v1/patients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to register patient");

      setToast({ open: true, message: `Patient registered! MRN: ${data.data?.mrn}`, severity: "success" });
      setForm(EMPTY);
      setErrors({});
      onSuccess?.({ id: data.data?.id, mrn: data.data?.mrn, name: data.data?.name });
      onClose();
    } catch (err: any) {
      setToast({ open: true, message: err.message || "Failed to register patient", severity: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setForm(EMPTY);
    setErrors({});
    onClose();
  };

  return (
    <>
      <FormDialog
        open={open}
        title="Register New Patient"
        submitLabel={submitting ? "Registering…" : "Add Patient"}
        onClose={handleClose}
        onSubmit={handleSubmit}
        maxWidth="sm"
      >
        {/* Personal Info */}
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            PERSONAL INFORMATION
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="First Name"
              value={form.firstName}
              onChange={set("firstName")}
              error={Boolean(errors.firstName)}
              helperText={errors.firstName}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Last Name"
              value={form.lastName}
              onChange={set("lastName")}
              error={Boolean(errors.lastName)}
              helperText={errors.lastName}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Date of Birth"
              type="date"
              value={form.dob}
              onChange={set("dob")}
              error={Boolean(errors.dob)}
              helperText={errors.dob}
              fullWidth
              size="small"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: new Date().toISOString().split("T")[0] },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Gender"
              value={form.gender}
              onChange={set("gender")}
              error={Boolean(errors.gender)}
              helperText={errors.gender}
              fullWidth
              size="small"
            >
              {GENDERS.map((g) => (
                <MenuItem key={g} value={g}>
                  {g}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Phone / Mobile"
              value={form.phone}
              onChange={set("phone")}
              error={Boolean(errors.phone)}
              helperText={errors.phone}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocalPhoneOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Email (optional)"
              value={form.email}
              onChange={set("email")}
              error={Boolean(errors.email)}
              helperText={errors.email}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              label="Address (optional)"
              value={form.address}
              onChange={set("address")}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <HomeOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        </Grid>

        {/* Medical Info */}
        <Stack spacing={0.5} sx={{ mt: 3, mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            MEDICAL INFORMATION
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Blood Group (optional)"
              value={form.bloodGroup}
              onChange={set("bloodGroup")}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <BloodtypeOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              <MenuItem value="">Unknown</MenuItem>
              {BLOOD_GROUPS.map((bg) => (
                <MenuItem key={bg} value={bg}>
                  {bg}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Known Allergies (optional)"
              value={form.allergies}
              onChange={set("allergies")}
              fullWidth
              size="small"
              placeholder="e.g. Penicillin, Nuts"
              helperText="Comma-separated"
            />
          </Grid>
        </Grid>

        {/* Emergency Contact */}
        <Stack spacing={0.5} sx={{ mt: 3, mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            EMERGENCY CONTACT (OPTIONAL)
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Contact Name"
              value={form.emergencyContact}
              onChange={set("emergencyContact")}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Contact Phone"
              value={form.emergencyPhone}
              onChange={set("emergencyPhone")}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Relation"
              value={form.emergencyRelation}
              onChange={set("emergencyRelation")}
              fullWidth
              size="small"
              placeholder="e.g. Spouse"
            />
          </Grid>
        </Grid>
      </FormDialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((t) => ({ ...t, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}
