import { TablePagination } from "@mui/material";
import type { PaginationMeta } from "../../hooks/useDoctors";

interface DataTablePaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  onRowsPerPageChange?: (limit: number) => void;
  rowsPerPageOptions?: number[];
}

export function DataTablePagination({
  meta,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25],
}: DataTablePaginationProps) {
  return (
    <TablePagination
      component="div"
      count={meta.totalItems}
      page={meta.page - 1}
      rowsPerPage={meta.limit}
      rowsPerPageOptions={rowsPerPageOptions}
      onPageChange={(_, newPage) => onPageChange(newPage + 1)}
      onRowsPerPageChange={(e) => {
        onRowsPerPageChange?.(parseInt(e.target.value, 10));
        onPageChange(1);
      }}
    />
  );
}
