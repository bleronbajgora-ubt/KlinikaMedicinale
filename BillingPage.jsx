import { useEffect, useState, useCallback } from "react";
import Button from "../components/ui/Button";
import Table from "../components/ui/Table";
import Modal from "../components/ui/Modal";
import OfflineBanner from "../components/ui/OfflineBanner";
import { useToast } from "../components/ui/Toast";
import * as invoiceService from "../services/invoiceService";
import * as patientService from "../services/patientService";
import http from "../services/http";
import { Download } from "lucide-react";

export default function BillingPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [amount, setAmount] = useState("");
  const [patientOptions, setPatientOptions] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await invoiceService.getAll();
      setInvoices(result.items);
      setOffline(result.offline);
    } catch (err) {
      console.error("[BillingPage] load:", err);
      addToast("Could not load invoices", "error");
      setInvoices(invoiceService.readInvoicesLocal());
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!showModal) return;
    (async () => {
      const p = await patientService.getAll();
      setPatientOptions(p.items);
    })();
  }, [showModal]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "text-emerald-400 bg-emerald-500/10";
      case "pending":
        return "text-amber-400 bg-amber-500/10";
      case "overdue":
        return "text-red-400 bg-red-500/10";
      default:
        return "text-slate-400 bg-slate-500/10";
    }
  };

  const downloadInvoice = async (invoice) => {
    if (offline) {
      addToast("Download needs the API running", "warning");
      return;
    }
    try {
      const res = await http.get(`/clinic/invoices/${invoice.id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${String(invoice.id).slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      addToast("Invoice downloaded", "success");
    } catch (err) {
      console.error("[BillingPage] download:", err);
      addToast("Download not available (endpoint or file missing)", "error");
    }
  };

  const submitInvoice = async () => {
    const name = patientName.trim();
    const amt = parseFloat(amount);
    if (!name) {
      addToast("Patient name is required", "error");
      return;
    }
    if (Number.isNaN(amt) || amt <= 0) {
      addToast("Enter a valid amount", "error");
      return;
    }
    setSaving(true);
    try {
      let result;
      if (!offline && selectedPatientId) {
        const p = patientOptions.find((x) => x.id === selectedPatientId);
        result = await invoiceService.create(
          {
            patientId: selectedPatientId,
            amount: amt,
            currency: "EUR",
            patientName: p?.fullName || name,
          },
          { preferLocal: false }
        );
      } else {
        result = await invoiceService.create(
          { patientName: name, amount: amt, currency: "EUR" },
          { preferLocal: offline }
        );
      }
      setInvoices(result.items);
      addToast("Invoice added", "success");
      setPatientName("");
      setAmount("");
      setSelectedPatientId("");
      setShowModal(false);
    } catch (err) {
      console.error("[BillingPage] create:", err);
      addToast("Could not save invoice", "error");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "id", label: "Invoice ID", render: (row) => String(row.id).slice(0, 8) },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="font-mono font-semibold">
          {row.amount?.toLocaleString?.() ?? row.amount} {row.currency}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(row.status)}`}>
          {row.status || "Draft"}
        </span>
      ),
    },
    { key: "patientName", label: "Patient" },
    {
      key: "issuedAtUtc",
      label: "Date",
      render: (row) => {
        const d = row.issuedAtUtc || row.createdAtUtc;
        return d ? new Date(d).toLocaleDateString() : "—";
      },
    },
  ];

  const actions = (invoice) => (
    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
      <Button size="sm" variant="ghost" onClick={() => downloadInvoice(invoice)} title="Download PDF">
        <Download className="h-3 w-3" />
      </Button>
    </div>
  );

  const inputClass =
    "w-full rounded-lg border border-slate-700/80 bg-slate-950/40 px-3 py-2.5 text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/25";

  return (
    <div className="space-y-6">
      {offline && (
        <OfflineBanner onRetry={load}>
          Invoices are stored in this browser. PDF download needs the server.
        </OfflineBanner>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Billing & invoices</h1>
          <p className="text-slate-400">Track invoices and payments.</p>
        </div>
        <Button
          onClick={() => {
            setSelectedPatientId("");
            setPatientName("");
            setAmount("");
            setShowModal(true);
          }}
          className="shrink-0"
        >
          Add invoice
        </Button>
      </div>

      <Table
        data={invoices}
        columns={columns}
        actions={actions}
        loading={loading}
        emptyMessage={loading ? "Loading…" : "No invoices yet."}
      />

      <Modal
        isOpen={showModal}
        title="New invoice"
        onClose={() => {
          setShowModal(false);
          setPatientName("");
          setAmount("");
          setSelectedPatientId("");
        }}
        onConfirm={submitInvoice}
        loading={saving}
        confirmText="Save invoice"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-700/60 bg-slate-900/50 p-3 text-sm text-slate-400">
            <p className="font-medium text-slate-300">How this works</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>
                <strong>Demo row:</strong> type a display name + amount — saved locally or shown in the table even
                without a real backend row.
              </li>
              <li>
                <strong>Real API invoice:</strong> when online, pick a patient below so we send a valid{" "}
                <code className="text-indigo-300">patientId</code> to <code className="text-indigo-300">POST /clinic/invoices</code>.
              </li>
              <li className="text-slate-500">
                Future improvement: a searchable patient picker synced from the API only.
              </li>
            </ul>
          </div>

          {!offline && patientOptions.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                Link to patient (optional — for real API)
              </label>
              <select
                value={selectedPatientId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedPatientId(id);
                  const p = patientOptions.find((x) => x.id === id);
                  if (p) setPatientName(p.fullName);
                }}
                className={inputClass}
              >
                <option value="">— Demo only (no patientId) —</option>
                {patientOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.email || "no email"})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Patient name (shown on invoice) *
            </label>
            <input
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className={inputClass}
              placeholder="e.g. Jane Doe"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Amount (EUR) *</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              placeholder="120.00"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
