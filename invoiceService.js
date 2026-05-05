import http from "./http.js";
import { fetchListAndCache } from "./syncFetch.js";

const STORAGE_KEY = "medix_local_invoices_v1";

function seedInvoices() {
  const issued = new Date().toISOString();
  return [
    {
      id: "44444444-4444-4444-4444-444444444401",
      patientName: "Demo Patient",
      amount: 120,
      currency: "EUR",
      status: "Pending",
      issuedAtUtc: issued,
      createdAtUtc: issued,
    },
  ];
}

export function readInvoicesLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = seedInvoices();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedInvoices();
  } catch {
    return seedInvoices();
  }
}

function writeInvoicesLocal(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function normalizeInvoiceRows(rows) {
  return rows.map((row) => ({
    ...row,
    createdAtUtc: row.createdAtUtc || row.issuedAtUtc,
  }));
}

export async function getAll() {
  return fetchListAndCache(
    "/clinic/invoices",
    { page: 1, pageSize: 100 },
    readInvoicesLocal,
    (items) => writeInvoicesLocal(items),
    (data) => normalizeInvoiceRows(data.items || [])
  );
}

function pushLocalInvoice(data) {
  const row = {
    id: crypto.randomUUID(),
    patientName: data.patientName || "Patient",
    amount: Number(data.amount) || 0,
    currency: data.currency || "EUR",
    status: "Pending",
    issuedAtUtc: new Date().toISOString(),
    createdAtUtc: new Date().toISOString(),
  };
  const list = readInvoicesLocal();
  list.unshift(row);
  writeInvoicesLocal(list);
  return list;
}

/** Create invoice: uses API when patientId is set and server is reachable; otherwise saves a demo row locally. */
export async function create(data, { preferLocal = false } = {}) {
  if (preferLocal) {
    const items = pushLocalInvoice(data);
    return { items, usedLocal: true };
  }
  if (data.patientId) {
    try {
      await http.post("/clinic/invoices", {
        patientId: data.patientId,
        appointmentId: data.appointmentId ?? null,
        amount: Number(data.amount) || 0,
        currency: data.currency || "EUR",
      });
      return await getAll();
    } catch (err) {
      console.error("[invoiceService] create API failed, saving locally:", err);
      const items = pushLocalInvoice(data);
      return { items, usedLocal: true };
    }
  }
  const items = pushLocalInvoice(data);
  return { items, usedLocal: true };
}
