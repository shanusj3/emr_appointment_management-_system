import { useState, useEffect, useMemo } from "react";
import {
  Alert,
  Box,
  Grid,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import { FormDialog } from "./FormDialog";
import { NewPatientForm } from "./NewPatientForm";
import { usePatientSearch, type PatientOption } from "../../hooks/usePatientSearch";
import { useDoctors } from "../../hooks/useDoctors";
import { createAppointment } from "../../hooks/useAppointments";
import {
  getDayName,
  to24h,
  generateTimeSlots,
} from "../../lib/schedule-utils";

const REASONS = [
  "General Checkup",
  "Follow-up",
  "Blood pressure review",
  "Vaccination",
  "Lab results",
  "Consultation",
  "Prescription renewal",
  "Other",
];

interface Form {
  patientId?: string;
  patientName: string;
  mrn: string;
  doctorId: string;
  date: string;
  time: string;
  reason: string;
  notes: string;
}

const today = new Date().toISOString().split("T")[0] ?? "";

const EMPTY: Form = {
  patientId: undefined,
  patientName: "",
  mrn: "",
  doctorId: "",
  date: today,
  time: "",
  reason: "",
  notes: "",
};

interface NewAppointmentFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function NewAppointmentForm({ open, onClose, onSuccess }: NewAppointmentFormProps) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { query, setQuery, options, loading: searchingPatients } = usePatientSearch();
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [selectedPatientOption, setSelectedPatientOption] = useState<PatientOption | null>(null);

  const filterDay = form.date ? getDayName(form.date) : getDayName(today);
  
  const { doctors, loading: doctorsLoading } = useDoctors({
    day: filterDay,
    limit: 100,
  });

  const selectedDoctor = doctors.find((d) => d.id === form.doctorId);
  const timeSlots = useMemo(() => {
    if (!selectedDoctor || !form.date) return [];
    return generateTimeSlots(selectedDoctor, getDayName(form.date));
  }, [selectedDoctor, form.date]);

  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setErrors({});
      setQuery("");
      setSelectedPatientOption(null);
    }
  }, [open, setQuery]);

  useEffect(() => {
    if (form.doctorId && !doctors.some((d) => d.id === form.doctorId)) {
      setForm((f) => ({ ...f, doctorId: "", time: "" }));
    }
  }, [doctors, form.doctorId]);

  const set = (field: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = (): boolean => {
    const errs: Partial<Form> = {};
    if (!form.patientName.trim()) errs.patientName = "Required";
    if (!form.doctorId) errs.doctorId = "Required";
    if (!form.date) errs.date = "Required";
    if (!form.time) errs.time = "Required";
    if (!form.reason) errs.reason = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await createAppointment({
        patient: form.patientName.trim(),
        patientId: form.patientId,
        mrn: form.mrn.trim() || undefined,
        doctorId: form.doctorId,
        date: form.date,
        time: to24h(form.time),
        reason: form.reason,
        notes: form.notes.trim() || undefined,
      });
      setToast("Appointment booked successfully!");
      setForm(EMPTY);
      setErrors({});
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      setToast(err instanceof Error ? err.message : "Failed to book appointment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setForm(EMPTY);
    setErrors({});
    setQuery("");
    setSelectedPatientOption(null);
    onClose();
  };

  return (
    <>
      <FormDialog
        open={open}
        title="Book New Appointment"
        submitLabel={submitting ? "Booking…" : "Book Appointment"}
        onClose={handleClose}
        onSubmit={handleSubmit}
        maxWidth="sm"
      >
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            PATIENT
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <Autocomplete
              freeSolo
              options={options}
              filterOptions={(opts) => {
                // Backend already does the filtering — pass results through as-is.
                // Always append "Add New Patient" so it shows even when there are no matches.
                return [
                  ...opts,
                  { id: "new", name: "Add New Patient", mrn: "", mobile: "", isNewPatient: true } as PatientOption,
                ];
              }}
              getOptionLabel={(option) => typeof option === "string" ? option : option.name}
              inputValue={query}
              onInputChange={(e, newInputValue) => setQuery(newInputValue)}
              value={selectedPatientOption}
              onChange={(e, newValue) => {
                if (typeof newValue === "string") {
                  setForm((f) => ({ ...f, patientName: newValue, patientId: undefined }));
                  setSelectedPatientOption(null);
                } else if (newValue?.isNewPatient) {
                  setShowNewPatient(true);
                } else if (newValue) {
                  setSelectedPatientOption(newValue);
                  setForm((f) => ({ ...f, patientName: newValue.name, mrn: newValue.mrn || "", patientId: newValue.id }));
                } else {
                  setSelectedPatientOption(null);
                  setForm((f) => ({ ...f, patientName: "", mrn: "", patientId: undefined }));
                }
              }}
              loading={searchingPatients}
              renderOption={(props, option) => {
                const { key, ...liProps } = props as typeof props & { key?: React.Key };
                if (option.isNewPatient) {
                  return (
                    <Box
                      key={key}
                      component="li"
                      {...liProps}
                      sx={{ color: "primary.main", fontWeight: "bold", px: 2, py: 1, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
                    >
                      + Add New Patient
                    </Box>
                  );
                }
                return (
                  <Box
                    key={key}
                    component="li"
                    {...liProps}
                    sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", px: 2, py: 1, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
                  >
                    <Typography variant="body2">{option.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.mobile ? `Mob: ${option.mobile}` : ""}{option.mrn ? ` | MRN: ${option.mrn}` : ""}
                    </Typography>
                  </Box>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Patient Full Name / Mobile"
                  error={Boolean(errors.patientName)}
                  helperText={errors.patientName}
                  size="small"
                  slotProps={{
                    ...params.slotProps,
                    input: {
                      ...(params.slotProps?.input ?? {}),
                      startAdornment: (
                        <>
                          <InputAdornment position="start" sx={{ pl: 1 }}>
                            <PersonOutlineIcon fontSize="small" />
                          </InputAdornment>
                          {(params.slotProps?.input as any)?.startAdornment ?? null}
                        </>
                      ),
                      endAdornment: (
                        <>
                          {searchingPatients ? <CircularProgress color="inherit" size={20} /> : null}
                          {(params.slotProps?.input as any)?.endAdornment ?? null}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="MRN (optional)"
              value={form.mrn}
              onChange={set("mrn")}
              fullWidth
              size="small"
              placeholder="e.g. 1024"
            />
          </Grid>
        </Grid>

        <Stack spacing={0.5} sx={{ mt: 3, mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            APPOINTMENT DETAILS
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <TextField
              select
              label="Doctor"
              value={form.doctorId}
              onChange={set("doctorId")}
              error={Boolean(errors.doctorId)}
              helperText={
                errors.doctorId ||
                (doctorsLoading
                  ? "Loading available doctors…"
                  : doctors.length === 0
                    ? "No doctors available for the selected date/time"
                    : "Showing doctors available at current schedule")
              }
              fullWidth
              size="small"
              disabled={doctorsLoading}
            >
              {doctors.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name} — {d.specialty}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Date"
              type="date"
              value={form.date}
              onChange={set("date")}
              error={Boolean(errors.date)}
              helperText={errors.date}
              fullWidth
              size="small"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: today },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Time Slot"
              value={form.time}
              onChange={set("time")}
              error={Boolean(errors.time)}
              helperText={errors.time || (form.doctorId ? undefined : "Select a doctor first")}
              fullWidth
              size="small"
              disabled={!form.doctorId}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTimeOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              {timeSlots.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              select
              label="Reason for Visit"
              value={form.reason}
              onChange={set("reason")}
              error={Boolean(errors.reason)}
              helperText={errors.reason}
              fullWidth
              size="small"
            >
              {REASONS.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              label="Additional Notes (optional)"
              value={form.notes}
              onChange={set("notes")}
              fullWidth
              size="small"
              multiline
              rows={3}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1 }}>
                      <NotesOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        </Grid>
      </FormDialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={toast?.includes("success") ? "success" : "error"}
          variant="filled"
          onClose={() => setToast(null)}
        >
          {toast}
        </Alert>
      </Snackbar>
      <NewPatientForm 
        open={showNewPatient}
        onClose={() => setShowNewPatient(false)}
        onSuccess={(newPatient) => {
          setShowNewPatient(false);
          const newOpt = { id: newPatient.id, name: newPatient.name, mrn: newPatient.mrn, mobile: "" };
          setSelectedPatientOption(newOpt);
          setForm((f) => ({ ...f, patientName: newPatient.name, mrn: newPatient.mrn, patientId: newPatient.id }));
          setQuery(newPatient.name);
        }}
      />
    </>
  );
}
