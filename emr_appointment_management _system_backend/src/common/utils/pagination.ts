import { PaginationQuery } from '../types';

export const getPaginationParams = (query: PaginationQuery) => {
  const page = Math.max(1, parseInt(String(query.page || 1), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String(query.limit || 10), 10)));
  const search = query.search ? String(query.search).trim() : '';
  const sortBy = query.sortBy ? String(query.sortBy) : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  return {
    page,
    limit,
    search,
    sortBy,
    sortOrder,
    offset: (page - 1) * limit,
  };
};

export const paginateArray = <T>(
  items: T[],
  page: number,
  limit: number,
  searchFn?: (item: T, search: string) => boolean,
  search?: string,
  sortBy?: string,
  sortOrder: 'asc' | 'desc' = 'desc'
) => {
  let filtered = [...items];

  if (search && searchFn) {
    filtered = filtered.filter(item => searchFn(item, search.toLowerCase()));
  }

  if (sortBy) {
    filtered.sort((a: any, b: any) => {
      const valA = a[sortBy] ?? '';
      const valB = b[sortBy] ?? '';
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  const totalItems = filtered.length;
  const startIndex = (page - 1) * limit;
  const paginatedItems = filtered.slice(startIndex, startIndex + limit);

  return {
    items: paginatedItems,
    totalItems,
    page,
    limit,
  };
};
