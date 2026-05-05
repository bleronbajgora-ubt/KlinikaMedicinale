import http from "./http.js";
import { fetchListAndCache } from "./syncFetch.js";

const STORAGE_KEY = "medix_local_doctors_v1";

function seedDoctors() {
  return [
    {
      id: "22222222-2222-2222-2222-222222222201",
      fullName: "Dr. Demo Smith",
      email: "doctor@demo.local",
      phone: "+1 555-0200",
      specialization: "General Practice",
      isAvailable: true,
    },
  ];
}

export function readDoctorsLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = seedDoctors();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedDoctors();
  } catch {
    return seedDoctors();
  }
}

function writeDoctorsLocal(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function getAll() {
  return fetchListAndCache(
    "/clinic/doctors",
    { page: 1, pageSize: 100 },
    readDoctorsLocal,
    writeDoctorsLocal
  );
}

export async function create(data, { preferLocal = false } = {}) {
  const payload = {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    password: data.password,
    phone: data.phone?.trim() || null,
    specialization: data.specialization.trim(),
  };
  if (preferLocal) {
    const list = readDoctorsLocal();
    list.push({
      id: crypto.randomUUID(),
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone || "",
      specialization: payload.specialization,
      isAvailable: true,
    });
    writeDoctorsLocal(list);
    return { items: list, offline: true };
  }
  try {
    await http.post("/clinic/doctors", payload);
    return await getAll();
  } catch (err) {
    console.error("[doctorService] create failed, saving locally:", err);
    return create(data, { preferLocal: true });
  }
}

export async function update(id, data, { preferLocal = false, currentDoctors = null } = {}) {
  const body = {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    phone: data.phone?.trim() || null,
    specialization: data.specialization.trim(),
  };
  if (preferLocal) {
    const base =
      Array.isArray(currentDoctors) && currentDoctors.length > 0 ? currentDoctors : readDoctorsLocal();
    const next = base.map((d) =>
      d.id === id ? { ...d, ...body, phone: body.phone || "", isAvailable: d.isAvailable ?? true } : d
    );
    writeDoctorsLocal(next);
    return { items: next, offline: true };
  }
  try {
    await http.put(`/clinic/doctors/${id}`, body);
    return await getAll();
  } catch (err) {
    console.error("[doctorService] update failed, using local store:", err);
    return update(id, data, { preferLocal: true, currentDoctors });
  }
}

export async function remove(id, { preferLocal = false, currentDoctors = null } = {}) {
  if (preferLocal) {
    const base =
      Array.isArray(currentDoctors) && currentDoctors.length > 0 ? currentDoctors : readDoctorsLocal();
    const next = base.filter((d) => d.id !== id);
    writeDoctorsLocal(next);
    return { items: next, offline: true };
  }
  try {
    await http.delete(`/clinic/doctors/${id}`);
    return await getAll();
  } catch (err) {
    console.error("[doctorService] delete failed, using local store:", err);
    return remove(id, { preferLocal: true, currentDoctors });
  }
}
