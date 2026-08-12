import { useState, useEffect, useCallback } from "react";
import { BACKEND_URL } from "../lib/utils";

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entity: string;
  entityId?: string;
  description: string;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditResponse {
  items: AuditLog[];
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useAudit(opts: { page?: number; limit?: number; action?: string; entity?: string } = {}) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState<Omit<AuditResponse, "items">>({
    totalItems: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (opts.page) params.append("page", opts.page.toString());
      if (opts.limit) params.append("limit", opts.limit.toString());
      if (opts.action) params.append("action", opts.action);
      if (opts.entity) params.append("entity", opts.entity);

      const res = await fetch(`${BACKEND_URL}/api/v1/audit?${params}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch audit logs");
      }

      setLogs(data.data.map((l: any) => ({
        id: l.id,
        userId: l.userId,
        userName: l.userName,
        userRole: l.userRole,
        action: l.action,
        entity: l.entity,
        entityId: l.entityId,
        description: l.description,
        ipAddress: l.ipAddress,
        createdAt: l.createdAt,
      })));
      setMeta(data.meta || { totalItems: 0, page: 1, limit: 10, totalPages: 0 });
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [opts.page, opts.limit, opts.action, opts.entity]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return { logs, meta, loading, error, refetch: fetchLogs };
}
