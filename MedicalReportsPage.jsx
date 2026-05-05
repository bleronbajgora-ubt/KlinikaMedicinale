import { useEffect, useMemo, useState } from "react";

// ✅ Correct imports — default exports, no .jsx extension
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Table from "../components/ui/Table";

import http from "../services/http";
import { Download, Upload } from "lucide-react";

export default function MedicalReportsPage() {
  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState(null);
  const [patientId, setPatientId] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAtUtc");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [file, setFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  const { addToast } = useToast();

  const patientGuid = useMemo(() => {
    if (!patientId) return null;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(patientId.trim()) ? patientId.trim() : null;
  }, [patientId]);

  const loadReports = async () => {
    try {
      const params = {
        page,
        pageSize,
        search,
        sortBy,
        sortDesc,
        patientId: patientGuid ?? undefined,
      };
      const res = await http.get("/medicalreports", { params });
      setReports(res.data.items ?? []);
      setMeta(res.data);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      addToast("Failed to load reports", "error");
    }
  };

  useEffect(() => {
    loadReports();
  }, [page, pageSize, search, sortBy, sortDesc, patientGuid]);

  const downloadReport = async (id, filename) => {
    try {
      const res = await http.get(`/medicalreports/${id}/download`, {
        responseType: "blob",
      });
      const blob = new Blob([res.data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || "report";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      addToast("Download failed", "error");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!patientGuid) {
      addToast("Enter a valid patient GUID", "error");
      return;
    }
    if (!file) {
      addToast("Select a file to upload", "error");
      return;
    }

    const formData = new FormData();
    formData.append("patientId", patientGuid);
    formData.append("description", description || "");
    formData.append("file", file);

    try {
      setUploadLoading(true);
      await http.post("/medicalreports/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      addToast("Upload successful! Check scan status.", "success");
      setFile(null);
      setDescription("");
      setPatientId("");
      await loadReports();
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      addToast(err?.response?.data?.message || "Upload failed", "error");
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h3 className="text-lg font-semibold text-slate-200 mb-4">
          Upload New Report
        </h3>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">
                Patient ID (GUID) *
              </label>
              <input
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-3 py-2 focus:ring-1 focus:ring-indigo-500"
                placeholder="3fa85f64-5717-4562-b3fc-2c963f66afa6"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">
                Description
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-3 py-2 focus:ring-1 focus:ring-indigo-500"
                placeholder="X-Ray, Lab work..."
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              File
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
            />
          </div>
          <Button type="submit" loading={uploadLoading}>
            <Upload className="mr-2 h-4 w-4" />
            {uploadLoading ? "Uploading..." : "Upload & Scan"}
          </Button>
        </form>
      </section>

      {/* Reports Table Section */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Search</label>
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-72 rounded bg-slate-800 px-3 py-2"
              placeholder="File name or patient..."
            />
          </div>
          <div className="flex gap-3">
            <div>
              <label className="mb-1 block text-sm text-slate-300">Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-44 rounded bg-slate-800 px-3 py-2"
              >
                <option value="createdAtUtc">Created</option>
                <option value="filename">File Name</option>
                <option value="patient">Patient</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Order</label>
              <button
                type="button"
                onClick={() => setSortDesc((v) => !v)}
                className="w-28 rounded bg-slate-800 px-3 py-2 text-sm"
              >
                {sortDesc ? "Desc" : "Asc"}
              </button>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Page Size</label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="w-24 rounded bg-slate-800 px-3 py-2"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table
            data={reports}
            columns={[
              { key: "originalFileName", label: "File Name" },
              { key: "patientName", label: "Patient" },
              {
                key: "fileSizeBytes",
                label: "Size",
                render: (r) => `${Math.round((r.fileSizeBytes || 0) / 1024)} KB`,
              },
              {
                key: "virusScanStatus",
                label: "Scan Status",
                render: (r) => (
                  <span
                    className={
                      r.virusScanStatus === "Clean" ? "text-emerald-400" : "text-red-400"
                    }
                  >
                    {r.virusScanStatus || "Pending"}
                  </span>
                ),
              },
              {
                key: "createdAtUtc",
                label: "Created",
                render: (r) => (r.createdAtUtc ? new Date(r.createdAtUtc).toLocaleString() : "-"),
              },
            ]}
            actions={(r) => (
              <Button size="sm" variant="ghost" onClick={() => downloadReport(r.id, r.originalFileName)}>
                <Download className="h-4 w-4" />
              </Button>
            )}
            loading={!meta}
            emptyMessage="No medical reports found."
          />
        </div>

        {meta && (
          <div className="mt-4 flex items-center justify-between">
            <button
              className="rounded bg-slate-800 px-3 py-2 text-sm disabled:opacity-50"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <div className="text-sm text-slate-300">
              Page {meta.page} (size {meta.pageSize}) · Total {meta.totalCount}
            </div>
            <button
              className="rounded bg-slate-800 px-3 py-2 text-sm disabled:opacity-50"
              disabled={meta.totalCount <= meta.page * meta.pageSize}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

