import http from "./http.js";
import { fetchListAndCache } from "./syncFetch.js";

const STORAGE_KEY = "medix_local_patients_v1";

function seedPatients() {
  return [
    {
      id: "11111111-1111-1111-1111-111111111101",
      fullName: "Demo Patient",
      email: "patient@demo.local",
      phone: "+1 555-0100",
      gender: "Male",
      dateOfBirth: "1990-05-15",
      medicalHistorySummary: "No known allergies (demo data).",
    },
  ];
}

export function readPatientsLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = seedPatients();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedPatients();
  } catch {
    return seedPatients();
  }
}

function writePatientsLocal(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Load patients: API when possible; cache successful responses to localStorage for offline use. */
export async function getAll() {
  return fetchListAndCache(
    "/clinic/patients",
    { page: 1, pageSize: 100 },
    readPatientsLocal,
    writePatientsLocal
  );
}

function buildApiPayload(data) {
  return {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    password: data.password,
    phone: data.phone?.trim() || null,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    medicalHistorySummary: (data.medicalHistorySummary || "").trim(),
  };
}

function buildLocalRow(payload) {
  return {
    id: crypto.randomUUID(),
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone || "",
    gender: payload.gender,
    dateOfBirth: payload.dateOfBirth,
    medicalHistorySummary: payload.medicalHistorySummary,
  };
}

/** Create patient (API or localStorage if API fails / offline mode). */
export async function create(data, { preferLocal = false } = {}) {
  const payload = buildApiPayload(data);
  if (preferLocal) {
    const list = readPatientsLocal();
    list.push(buildLocalRow(payload));
    writePatientsLocal(list);
    return { items: list, offline: true };
  }
  try {
    await http.post("/clinic/patients", payload);
    return await getAll();
  } catch (err) {
    console.error("[patientService] create failed, saving locally:", err);
    return create(data, { preferLocal: true });
  }
}

/** Update patient */
export async function update(id, data, { preferLocal = false, currentPatients = null } = {}) {
  const body = {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    phone: data.phone?.trim() || null,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    medicalHistorySummary: (data.medicalHistorySummary || "").trim(),
  };
  if (preferLocal) {
    const base =
      Array.isArray(currentPatients) && currentPatients.length > 0 ? currentPatients : readPatientsLocal();
    const next = base.map((p) =>
      p.id === id ? { ...p, ...body, phone: body.phone || "" } : p
    );
    writePatientsLocal(next);
    return { items: next, offline: true };
  }
  try {
    await http.put(`/clinic/patients/${id}`, body);
    return await getAll();
  } catch (err) {
    console.error("[patientService] update failed, using local store:", err);
    return update(id, data, { preferLocal: true, currentPatients });
  }
}

/** Deactivate / remove — uses currentPatients when API fails so the UI list stays consistent */
export async function remove(id, { preferLocal = false, currentPatients = null } = {}) {
  if (preferLocal) {
    const base =
      Array.isArray(currentPatients) && currentPatients.length > 0 ? currentPatients : readPatientsLocal();
    const next = base.filter((p) => p.id !== id);
    writePatientsLocal(next);
    return { items: next, offline: true };
  }
  try {
    await http.delete(`/clinic/patients/${id}`);
    return await getAll();
  } catch (err) {
    console.error("[patientService] delete failed, using local store:", err);
    return remove(id, { preferLocal: true, currentPatients });
  }
}
