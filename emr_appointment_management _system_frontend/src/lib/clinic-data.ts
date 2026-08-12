export type Status = "Scheduled" | "Arrived" | "In Consultation" | "Completed";

export interface Appointment {
  id: string;
  patient: string;
  mrn: string;
  doctor: string;
  time: string;
  reason: string;
  status: Status;
}

export const appointments: Appointment[] = [];

export const doctors: Array<{ id: string; name: string; specialty: string; room: string; today: number }> = [];

export const statusColor: Record<string, "default" | "info" | "warning" | "success"> = {
  Scheduled: "default",
  Arrived: "info",
  Waiting: "warning",
  "In Consultation": "warning",
  Completed: "success",
};

export const counts = {
  doctors: doctors.length,
  today: appointments.length,
  waiting: appointments.filter((a) => a.status === "Arrived" || (a.status as string) === "Waiting").length,
  completed: appointments.filter((a) => a.status === "Completed").length,
};
