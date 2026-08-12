import { useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Alert,
  Button,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { NewAppointmentForm } from "./NewAppointmentForm";
import { NewPatientForm } from "./NewPatientForm";

export type QuickActionId =
  | "new-appointment"
  | "new-patient"
  | "search-patient"
  | "start-consultation"
  | "mark-completed"
  | "view-schedule"
  | string;

export type QuickAction = {
  id: QuickActionId;
  label: string;
  icon?: ReactNode;
  variant?: "contained" | "outlined";
  /** Navigate to this route when clicked. */
  to?: string;
  /** Show a simple toast message (no form). */
  message?: string;
  /** Custom onClick handler. */
  onClick?: () => void;
};

type OpenDialog = "new-appointment" | "new-patient" | null;

export function QuickActionsPanel({
  actions,
  title = "Quick Actions",
}: {
  actions: QuickAction[];
  title?: string;
}) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleClick = (action: QuickAction) => {
    if (action.onClick) {
      action.onClick();
      return;
    }
    if (action.to) {
      void navigate({ to: action.to });
      return;
    }
    if (action.id === "new-appointment") {
      setDialog("new-appointment");
      return;
    }
    if (action.id === "new-patient") {
      setDialog("new-patient");
      return;
    }
    setToast(action.message ?? `${action.label} done`);
  };

  return (
    <>
      <Paper sx={{ p: 2.25, height: "fit-content" }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
          {title}
        </Typography>
        <Stack spacing={1}>
          {actions.map((action) => (
            <Button
              key={action.id}
              variant={action.variant ?? "outlined"}
              startIcon={action.icon}
              onClick={() => handleClick(action)}
              fullWidth
            >
              {action.label}
            </Button>
          ))}
        </Stack>
      </Paper>

      <NewAppointmentForm
        open={dialog === "new-appointment"}
        onClose={() => setDialog(null)}
      />

      <NewPatientForm
        open={dialog === "new-patient"}
        onClose={() => setDialog(null)}
      />

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={2500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToast(null)}>
          {toast}
        </Alert>
      </Snackbar>
    </>
  );
}
