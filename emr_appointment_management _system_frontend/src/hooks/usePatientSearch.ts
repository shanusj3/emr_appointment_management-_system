import { useState, useEffect, useMemo, useRef } from "react";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface PatientOption {
  id: string;
  name: string;
  mrn: string;
  mobile: string;
  isNewPatient?: boolean; // For the "Add New Patient" option
}

export function usePatientSearch() {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<PatientOption[]>([]);
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPatients = useMemo(
    () => async (searchQuery: string) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      
      if (!searchQuery.trim()) {
        setOptions([]);
        return;
      }

      timeoutRef.current = setTimeout(async () => {
        setLoading(true);
        try {
          const res = await fetch(`${BACKEND_URL}/api/v1/patients?q=${encodeURIComponent(searchQuery)}&limit=10`, {
            credentials: "include",
          });
          const data = await res.json();
          if (res.ok && data.data) {
            setOptions(
              data.data.map((p: any) => ({
                id: p.id || p._id,
                name: p.name,
                mrn: p.mrn,
                mobile: p.mobile,
              }))
            );
          }
        } catch (error) {
          console.error("Failed to search patients", error);
        } finally {
          setLoading(false);
        }
      }, 300);
    },
    []
  );

  useEffect(() => {
    fetchPatients(query);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query, fetchPatients]);

  return { query, setQuery, options, loading };
}
