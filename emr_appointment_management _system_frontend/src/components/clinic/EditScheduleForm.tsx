import { useState, useEffect } from "react";
import {
  Alert,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
  Box,
  Divider,
} from "@mui/material";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { FormDialog } from "./FormDialog";
import { type Doctor } from "../../hooks/useDoctors";

const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface EditScheduleFormProps {
  open: boolean;
  onClose: () => void;
  doctor: Doctor | null;
  onSuccess?: () => void;
}

export function EditScheduleForm({ open, onClose, doctor, onSuccess }: EditScheduleFormProps) {
  const [workingDays, setWorkingDays] = useState<string[]>([]);
  const [timings, setTimings] = useState<Record<string, { start: string; end: string }>>({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && doctor) {
      setWorkingDays(doctor.workingDays || []);
      const initialTimings: Record<string, { start: string; end: string }> = {};
      
      // Initialize with existing timings if available
      if (doctor.sessionTimings && doctor.sessionTimings.length > 0) {
        doctor.sessionTimings.forEach(timing => {
          if (timing.day) {
            initialTimings[timing.day] = { start: timing.start, end: timing.end };
          }
        });
      }
      
      // For any working day without a specific timing, provide a default
      (doctor.workingDays || []).forEach(day => {
        if (!initialTimings[day]) {
          // fallback if older schema
          const fallback = doctor.sessionTimings?.[0] || { start: "09:00", end: "17:00" };
          initialTimings[day] = { start: fallback.start, end: fallback.end };
        }
      });

      setTimings(initialTimings);
      setError("");
    }
  }, [open, doctor]);

  const handleDayToggle = (day: string) => {
    setWorkingDays((prev) => {
      const isWorking = prev.includes(day);
      if (isWorking) {
        return prev.filter((d) => d !== day);
      } else {
        // Initialize timing when a day is selected
        setTimings(t => ({ ...t, [day]: t[day] || { start: "09:00", end: "17:00" } }));
        return [...prev, day];
      }
    });
  };

  const handleTimingChange = (day: string, field: "start" | "end", value: string) => {
    setTimings(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }));
  };

  const handleSubmit = async () => {
    if (!doctor) return;
    setLoading(true);
    setError("");
    
    // Compile final sessionTimings array based on selected workingDays
    const sessionTimings = workingDays.map(day => ({
      day,
      start: timings[day]?.start || "09:00",
      end: timings[day]?.end || "17:00",
    }));

    try {
      const user = localStorage.getItem("user");
      const token = user ? JSON.parse(user).token : null;

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/v1/doctors/${doctor.id}/schedule`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          workingDays,
          sessionTimings,
          slotDuration: 15,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update schedule");
      }

      setToast(true);
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error updating schedule");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FormDialog
        open={open}
        title={`Edit Schedule - ${doctor?.name || ""}`}
        submitLabel={loading ? "Saving..." : "Save Schedule"}
        onClose={onClose}
        onSubmit={handleSubmit}
        maxWidth="md"
      >
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: "0.08em" }}>
            DAILY TIMINGS
          </Typography>
        </Stack>

        <Box sx={{ mb: 3 }}>
          {ALL_DAYS.map((day, index) => {
            const isWorking = workingDays.includes(day);
            return (
              <Box key={day}>
                <Stack 
                  direction={{ xs: "column", sm: "row" }} 
                  alignItems={{ sm: "center" }}
                  spacing={2} 
                  sx={{ py: 1.5 }}
                >
                  <FormControlLabel
                    sx={{ width: { sm: 140 }, m: 0 }}
                    control={
                      <Checkbox
                        checked={isWorking}
                        onChange={() => handleDayToggle(day)}
                      />
                    }
                    label={day}
                  />
                  
                  {isWorking ? (
                    <Grid container spacing={2} sx={{ flexGrow: 1 }}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          label="Start Time"
                          type="time"
                          value={timings[day]?.start || "09:00"}
                          onChange={(e) => handleTimingChange(day, "start", e.target.value)}
                          fullWidth
                          size="small"
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <AccessTimeOutlinedIcon fontSize="small" />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          label="End Time"
                          type="time"
                          value={timings[day]?.end || "17:00"}
                          onChange={(e) => handleTimingChange(day, "end", e.target.value)}
                          fullWidth
                          size="small"
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <AccessTimeOutlinedIcon fontSize="small" />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1, px: 1 }}>
                      Not working
                    </Typography>
                  )}
                </Stack>
                {index < ALL_DAYS.length - 1 && <Divider />}
              </Box>
            );
          })}
        </Box>
      </FormDialog>

      <Snackbar
        open={toast}
        autoHideDuration={3000}
        onClose={() => setToast(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToast(false)}>
          Schedule updated successfully!
        </Alert>
      </Snackbar>
    </>
  );
}
