import { useEffect, useState } from "react";

// ✅ Correct default imports for UI components
import Button from "../components/ui/Button";
import Table from "../components/ui/Table";

// ✅ Toast hook (named export)
import { useToast } from "../components/ui/Toast";

// HTTP helper
import http from "../services/http";

export default function AuditLogsPage() {
  const { addToast } = useToast(); // toast function

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAtUtc");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ✅ Fetch audit logs
  const load = async () => {
    try {
      const res = await http.get("/auditlogs", {
        params: { page, pageSize, search, sortBy, sortDesc },
      });
      setItems(res.data.items ?? []);
      setMeta(res.data);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      addToast("Failed to load audit logs", "error");
    }
  };

  // ✅ Load when dependencies change
  useEffect(() => {
    load();
  }, [page, pageSize, search, sortBy, sortDesc, addToast]);

  return (
    <div className="space-y-6 p-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        {/* Table component */}
        <Table
          data={items}
          columns={[
            { key: "action", label: "Action" },
            {
              key: "entityType",
              label: "Entity",
              render: (row) => `${row.entityType}${row.entityId ? `:${row.entityId}` : ""}`,
            },
            { key: "httpMethod", label: "Method" },
            { key: "requestPath", label: "Path" },
            { key: "statusCode", label: "Status" },
            { key: "ipAddress", label: "IP", render: (row) => row.ipAddress || "-" },
            {
              key: "createdAtUtc",
              label: "Created",
              render: (row) => (row.createdAtUtc ? new Date(row.createdAtUtc).toLocaleString() : "-"),
            },
          ]}
          loading={!meta}
          emptyMessage="No audit logs."
        />

        {/* Optional native table for reference */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400">
                <th>Action</th>
                <th>Entity</th>
                <th>Method</th>
                <th>Path</th>
                <th>Status</th>
                <th>IP</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? (
                items.map((x) => (
                  <tr key={x.id} className="border-t border-slate-800">
                    <td className="py-2">{x.action}</td>
                    <td>{x.entityType}{x.entityId ? `:${x.entityId}` : ""}</td>
                    <td>{x.httpMethod}</td>
                    <td className="max-w-xs break-all">{x.requestPath}</td>
                    <td>{x.statusCode}</td>
                    <td>{x.ipAddress || "-"}</td>
                    <td>{x.createdAtUtc ? new Date(x.createdAtUtc).toLocaleString() : "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No audit logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && (
          <div className="mt-4 flex items-center justify-between">
            <Button
              className="rounded bg-slate-800 px-3 py-2 text-sm disabled:opacity-50"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>

            <div className="text-sm text-slate-300">
              Page {meta.page} (size {meta.pageSize}) · Total {meta.totalCount}
            </div>

            <Button
              className="rounded bg-slate-800 px-3 py-2 text-sm disabled:opacity-50"
              disabled={meta.totalCount <= meta.page * meta.pageSize}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}