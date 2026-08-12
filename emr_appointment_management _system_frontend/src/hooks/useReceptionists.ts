import { useState, useEffect, useCallback } from "react";

const BACKEND_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface Receptionist {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "receptionist";
  createdAt: string;
}

export function useReceptionists() {
  const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReceptionists = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const user = localStorage.getItem("user");
      const token = user ? JSON.parse(user).token : null;
      const res = await fetch(`${BACKEND_URL}/api/v1/users?role=receptionist`, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch receptionists");
      // Filter to only receptionist role
      const items: Receptionist[] = (data.data?.items || data.data || []).filter(
        (u: any) => u.role === "receptionist"
      );
      setReceptionists(items);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReceptionists();
  }, [fetchReceptionists]);

  return { receptionists, loading, error, refetch: fetchReceptionists };
}

export async function createReceptionist(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;
  const res = await fetch(`${BACKEND_URL}/api/v1/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify({ ...data, role: "receptionist" }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Failed to create receptionist");
  return json.data;
}

export async function deleteReceptionist(id: string) {
  const user = localStorage.getItem("user");
  const token = user ? JSON.parse(user).token : null;
  const res = await fetch(`${BACKEND_URL}/api/v1/users/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });
  if (!res.ok) {
    const json = await res.json();
    throw new Error(json.message || "Failed to delete receptionist");
  }
}
