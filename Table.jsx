import { useEffect, useMemo, useState } from 'react';
import { Button } from './Button';
import { Spinner } from './Spinner';
import { ChevronDown, ChevronUp, Search, ChevronLeft, ChevronRight } from 'lucide-react';

// Unified DataTable component - handles search, sort, pagination, actions
// Props: data (array), columns (array {key, label, sortable?}), actions (fn(row) => JSX)
// Why? Replaces inconsistent page tables. Beginner-friendly: declarative columns, auto-handles state.
const Table = ({
  data = [],
  columns = [],
  actions, // function(row) returns action buttons JSX
  onRowClick, // optional: fn(row) on row click
  loading = false,
  pageSize: defaultPageSize = 10,
  emptyMessage = 'No data found.',
  className = ''
}) => {
  // Local state for search/sort/page - simple, no complex deps
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState(columns[0]?.key || '');
  const [sortDesc, setSortDesc] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(defaultPageSize);

  // Filter data by search (case-insensitive across all columns)
  const filteredData = useMemo(() => {
    if (!search) return data;
    return data.filter(row =>
      columns.some(col => 
        String(row[col.key] || '').toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [data, search, columns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortBy || !filteredData.length) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      
      // Handle dates/numbers/strings
      if (aVal instanceof Date && bVal instanceof Date) {
        return sortDesc ? bVal - aVal : aVal - bVal;
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDesc ? bVal - aVal : aVal - bVal;
      }
      const strA = String(aVal || '').toLowerCase();
      const strB = String(bVal || '').toLowerCase();
      return sortDesc ? strB.localeCompare(strA) : strA.localeCompare(strB);
    });
  }, [filteredData, sortBy, sortDesc]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((page - 1) * pageSize, page * pageSize);

  // Reset page on search/sort change
  useEffect(() => {
    setPage(1);
  }, [search, sortBy, sortDesc]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-800 bg-slate-900">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Controls: Search + Sort/PageSize */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-72 rounded-lg bg-slate-800 pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {columns.some(c => c.sortable !== false) && (
            <>
              <div className="flex items-center gap-1 text-sm text-slate-400">
                <span>Sort:</span>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded bg-slate-800 px-3 py-1 text-sm focus:ring-1"
                >
                  {columns.map(col => (
                    <option key={col.key} value={col.key}>{col.label}</option>
                  ))}
                </select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSortDesc(!sortDesc)}
                  className="h-8 w-12 p-0"
                >
                  {sortDesc ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/50 bg-slate-900/50 shadow-lg backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-800/50 bg-slate-900/50">
            <tr>
              {columns.map(col => (
                <th 
                  key={col.key}
                  className="px-4 py-3 text-left font-medium text-slate-300 first:rounded-l-xl last:rounded-r-xl"
                >
                  {col.label}
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right text-slate-400">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length ? (
              paginatedData.map((row, idx) => (
                <tr 
                  key={row.id || idx}
                  className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map(col => (
                    <td key={col.key} className="px-4 py-3">
                      {col.render ? col.render(row) : row[col.key] || '-'}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3 text-right">
                      {actions(row)}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="py-12 text-center text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 h-4 w-4" /> Previous
          </Button>
          
          <div className="text-sm text-slate-400">
            Page {page} of {totalPages} • {sortedData.length} results
          </div>
          
          <Button
            variant="ghost"
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            Next <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default Table;

