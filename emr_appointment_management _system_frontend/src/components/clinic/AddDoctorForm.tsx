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
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { FormDialog } from "./FormDialog";

const SPECIALTIES = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
  "Neurology",
  "Gynecology",
  "Ophthalmology",
  "ENT",
  "Oncology",
];

const ROOMS = ["A-1", "A-2", "A-3", "B-1", "B-2", "B-3", "B-4", "C-1", "C-2"];

interface Form {
  firstName: string;
  lastName: string;
  specialty: string;
  room: string;
  phone: string;
  email: string;
  password: string;
  qualification: string;
  experience: string;
}

const EMPTY: Form = {
  firstName: "",
  lastName: "",
  specialty: "",
  room: "",
  phone: "",
  email: "",
  password: "",
  qualification: "",
  experience: "",
};

interface AddDoctorFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddDoctorForm({ open, onClose, onSuccess }: AddDoctorFormProps) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [toast, setToast] = useState(false);

  const set = (field: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = (): boolean => {
    const errs: Partial<Form> = {};
    if (!form.firstName.trim()) errs.firstName = "Required";
    if (!form.lastName.trim()) errs.lastName = "Required";
    if (!form.specialty) errs.specialty = "Required";
    if (!form.room) errs.room = "Required";
    if (!form.phone.trim()) errs.phone = "Required";
    
    if (!form.email.trim()) {
      errs.email = "Required for login";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = "Invalid email";
    }

    if (!form.password) {
      errs.password = "Required";
    } else if (form.password.length < 6) {
      errs.password = "Min 6 chars";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      const user = localStorage.getItem("user");
      const token = user ? JSON.parse(user).token : null;
      
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/v1/doctors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to add doctor");
      }

      setToast(true);
      setForm(EMPTY);
      setErrors({});
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error adding doctor");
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
        title="Add New Doctor"
        submitLabel="Add Doctor"
        onClose={handleClose}
        onSubmit={handleSubmit}
        maxWidth="sm"
      >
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
              label="Phone"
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
              label="Email (for login)"
              value={form.email}
              onChange={set("email")}
              error={Boolean(errors.email)}
              helperText={errors.email || "Used as login username"}
              fullWidth
              size="small"
              required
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
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={set("password")}
              error={Boolean(errors.password)}
              helperText={errors.password || "Min 6 chars — doctor's login password"}
              fullWidth
              size="small"
              required
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        </Grid>

        <Stack spacing={0.5} sx={{ mt: 3, mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            PROFESSIONAL DETAILS
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Specialty"
              value={form.specialty}
              onChange={set("specialty")}
              error={Boolean(errors.specialty)}
              helperText={errors.specialty}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MedicalServicesOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              {SPECIALTIES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Assigned Room"
              value={form.room}
              onChange={set("room")}
              error={Boolean(errors.room)}
              helperText={errors.room}
              fullWidth
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MeetingRoomOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              {ROOMS.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Qualification (e.g. MBBS, MD)"
              value={form.qualification}
              onChange={set("qualification")}
              fullWidth
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Years of Experience"
              value={form.experience}
              onChange={set("experience")}
              fullWidth
              size="small"
              type="number"
              slotProps={{ htmlInput: { min: 0, max: 60 } }}
            />
          </Grid>
        </Grid>
      </FormDialog>

      <Snackbar
        open={toast}
        autoHideDuration={3000}
        onClose={() => setToast(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToast(false)}>
          Doctor added successfully!
        </Alert>
      </Snackbar>
    </>
  );
}
