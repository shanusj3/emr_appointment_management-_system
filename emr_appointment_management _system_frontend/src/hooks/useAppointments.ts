import { useState, useEffect, useCallback } from "react";
import type { Appointment, Status } from "../lib/clinic-data";
import type { PaginationMeta } from "./useDoctors";
import { to12h } from "../lib/schedule-utils";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

interface UseAppointmentsOptions {
  page?: number;
  limit?: number;
  search?: string;
  date?: string;
}

function normalizeAppointment(a: Record<string, unknown>): Appointment {
  const doctor = a.doctorId as Record<string, unknown> | undefined;
  const doctorName = doctor
    ? `${doctor.firstName ?? ""} ${doctor.lastName ?? ""}`.trim() || (doctor.name as string)
    : "Unknown";

  return {
    id: (a.id ?? a._id) as string,
    patient: a.patient as string,
    mrn: (a.mrn as string) || "—",
    doctor: doctorName,
    time: to12h(a.time as string),
    reason: a.reason as string,
    status: a.status as Status,
  };
}

export function useAppointments(options: UseAppointmentsOptions = {}) {
  const { page = 1, limit = 10, search = "", date = "" } = options;
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set("search", search);
      if (date) params.set("date", date);

      const res = await fetch(`${BACKEND_URL}/api/v1/appointments?${params}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch appointments");
      }

      // Handle both paginated shape (data.data = [...]) and fallback shape (data.data = { items: [], ... })
      const items = Array.isArray(data.data) ? data.data : (data.data?.items || []);
      setAppointments(items.map(normalizeAppointment));
      if (data.meta) {
        setMeta({
          page: data.meta.page ?? page,
          limit: data.meta.limit ?? limit,
          totalItems: data.meta.totalItems ?? 0,
          totalPages: data.meta.totalPages ?? 1,
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, date]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return { appointments, meta, loading, error, refetch: fetchAppointments };
}

export async function createAppointment(payload: {
  patient: string;
  patientId?: string;
  mrn?: string;
  doctorId: string;
  date: string;
  time: string;
  reason: string;
  notes?: string;
}) {
  const res = await fetch(`${BACKEND_URL}/api/v1/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to create appointment");
  }
  return data.data;
}
