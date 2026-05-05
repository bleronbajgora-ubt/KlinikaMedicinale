import http from "./http.js";
import { fetchListAndCache } from "./syncFetch.js";

const STORAGE_KEY = "medix_local_appointments_v1";

function seedAppointments() {
  const start = new Date();
  start.setHours(10, 0, 0, 0);
  return [
    {
      id: "33333333-3333-3333-3333-333333333301",
      startAtUtc: start.toISOString(),
      endAtUtc: new Date(start.getTime() + 3600000).toISOString(),
      patientName: "Demo Patient",
      doctorName: "Dr. Demo Smith",
      status: "Scheduled",
      reason: "Annual checkup (demo)",
    },
  ];
}

export function readAppointmentsLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = seedAppointments();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedAppointments();
  } catch {
    return seedAppointments();
  }
}

function writeAppointmentsLocal(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function getAll() {
  return fetchListAndCache(
    "/clinic/appointments",
    { page: 1, pageSize: 100 },
    readAppointmentsLocal,
    writeAppointmentsLocal
  );
}

function pushLocalAppointment(data, payload) {
  const list = readAppointmentsLocal();
  list.push({
    id: crypto.randomUUID(),
    startAtUtc: payload.startAtUtc,
    endAtUtc: payload.endAtUtc,
    patientName: data.patientName || "Patient",
    doctorName: data.doctorName || "Doctor",
    status: "Scheduled",
    reason: payload.reason,
  });
  writeAppointmentsLocal(list);
  return list;
}

/**
 * Create: POST to API when patientId + doctorId exist and preferLocal is false; otherwise save a demo row locally.
 */
export async function create(data, { preferLocal = false } = {}) {
  const payload = {
    patientId: data.patientId,
    doctorId: data.doctorId,
    startAtUtc: data.startAtUtc,
    endAtUtc: data.endAtUtc,
    reason: data.reason || "",
  };

  const useLocal = preferLocal || !payload.patientId || !payload.doctorId;
  if (useLocal) {
    const items = pushLocalAppointment(data, payload);
    return { items, offline: true };
  }

  try {
    await http.post("/clinic/appointments", payload);
    return await getAll();
  } catch (err) {
    console.error("[appointmentService] create API failed, saving locally:", err);
    const items = pushLocalAppointment(data, payload);
    return { items, offline: true };
  }
}
