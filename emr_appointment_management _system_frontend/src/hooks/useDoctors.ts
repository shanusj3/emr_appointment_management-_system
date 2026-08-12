import { useState, useEffect, useCallback } from "react";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  room: string;
  today: number;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  qualification?: string;
  experience?: number;
  workingDays?: string[];
  sessionTimings?: { day: string; start: string; end: string }[];
  breakTimings?: { start: string; end: string }[];
  slotDuration?: number;
}

interface UseDoctorsOptions {
  page?: number;
  limit?: number;
  search?: string;
  day?: string;
  time?: string;
}

function normalizeDoctor(d: Record<string, unknown>): Doctor {
  const id = (d.id ?? d._id) as string;
  const name =
    (d.name as string) ||
    `${d.firstName ?? ""} ${d.lastName ?? ""}`.trim();
  return { ...d, id, name, today: (d.today as number) || 0 } as Doctor;
}

export function useDoctors(options: UseDoctorsOptions = {}) {
  const { page = 1, limit = 50, search = "", day = "", time = "" } = options;
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) params.set("search", search);
      if (day) params.set("day", day);
      if (time) params.set("time", time);

      const res = await fetch(`${BACKEND_URL}/api/v1/doctors?${params}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch doctors");
      }

      // Handle both paginated shape (data.data = [...]) and fallback shape (data.data = { items: [], ... })
      const items = Array.isArray(data.data) ? data.data : (data.data?.items || []);
      setDoctors(items.map(normalizeDoctor));
      if (data.meta) {
        setMeta({
          page: data.meta.page ?? page,
          limit: data.meta.limit ?? limit,
          totalItems: data.meta.totalItems ?? 0,
          totalPages: data.meta.totalPages ?? 1,
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch doctors");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, day, time]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  return { doctors, meta, loading, error, refetch: fetchDoctors };
}

export function useDoctor(id: string) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDoctor = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/doctors/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch doctor");
      }
      setDoctor(normalizeDoctor(data.data));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch doctor");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDoctor();
  }, [fetchDoctor]);

  return { doctor, loading, error, refetch: fetchDoctor };
}
