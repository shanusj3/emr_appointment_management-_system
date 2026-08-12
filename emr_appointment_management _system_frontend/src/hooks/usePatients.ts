import { useState, useEffect, useCallback } from "react";
import { BACKEND_URL } from "../lib/utils";

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  mobile: string;
  email?: string;
  gender?: string;
  age?: number;
  dateOfBirth?: string;
  bloodGroup?: string;
  address?: string;
  isActive: boolean;
}

export interface PatientsResponse {
  items: Patient[];
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function usePatients(opts: { page?: number; limit?: number; search?: string } = {}) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [meta, setMeta] = useState<Omit<PatientsResponse, "items">>({
    totalItems: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (opts.page) params.append("page", opts.page.toString());
      if (opts.limit) params.append("limit", opts.limit.toString());
      if (opts.search) params.append("q", opts.search);

      const res = await fetch(`${BACKEND_URL}/api/v1/patients?${params}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch patients");
      }

      setPatients(
        data.data.map((p: any) => ({
          id: p.id,
          mrn: p.mrn,
          name: p.name,
          mobile: p.mobile,
          email: p.email,
          gender: p.gender,
          age: p.age,
          dateOfBirth: p.dateOfBirth,
          bloodGroup: p.bloodGroup,
          address: p.address,
          isActive: p.isActive,
        }))
      );
      setMeta(data.meta || { totalItems: 0, page: 1, limit: 10, totalPages: 0 });
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [opts.page, opts.limit, opts.search]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  return { patients, meta, loading, error, refetch: fetchPatients };
}
