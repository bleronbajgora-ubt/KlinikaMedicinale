import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import OfflineBanner from "../components/ui/OfflineBanner";
import { useToast } from "../components/ui/Toast";
import * as appointmentService from "../services/appointmentService";
import * as patientService from "../services/patientService";
import * as doctorService from "../services/doctorService";
import { Clock, BadgeCheck, X } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-slate-700/80 bg-slate-950/40 px-3 py-2.5 text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/25";

function toDatetimeLocalValue(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [patientOptions, setPatientOptions] = useState([]);
  const [doctorOptions, setDoctorOptions] = useState([]);
  const { addToast } = useToast();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      patientId: "",
      doctorId: "",
      patientName: "",
      doctorName: "",
      startLocal: toDatetimeLocalValue(new Date()),
      reason: "",
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await appointmentService.getAll();
      setAppointments(result.items);
      setOffline(result.offline);
    } catch (err) {
      console.error("[AppointmentsPage] load:", err);
      addToast("Could not load appointments", "error");
      setAppointments(appointmentService.readAppointmentsLocal());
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
      const [p, d] = await Promise.all([patientService.getAll(), doctorService.getAll()]);
      setPatientOptions(p.items);
      setDoctorOptions(d.items);
    })();
  }, [showModal]);

  const openModal = () => {
    reset({
      patientId: "",
      doctorId: "",
      patientName: "",
      doctorName: "",
      startLocal: toDatetimeLocalValue(new Date()),
      reason: "",
    });
    setShowModal(true);
  };

  const onSubmit = async (fd) => {
    const start = new Date(fd.startLocal);
    if (Number.isNaN(start.getTime())) {
      addToast("Pick a valid date and time", "error");
      return;
    }
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const base = {
      startAtUtc: start.toISOString(),
      endAtUtc: end.toISOString(),
      reason: (fd.reason || "").trim(),
    };

    setSaving(true);
    try {
      let result;
      if (offline) {
        if (!fd.patientName?.trim() || !fd.doctorName?.trim()) {
          addToast("Enter patient and doctor names", "error");
          setSaving(false);
          return;
        }
        result = await appointmentService.create(
          {
            ...base,
            patientName: fd.patientName.trim(),
            doctorName: fd.doctorName.trim(),
          },
          { preferLocal: true }
        );
      } else {
        if (!fd.patientId || !fd.doctorId) {
          addToast("Select a patient and a doctor (from your clinic list)", "error");
          setSaving(false);
          return;
        }
        const p = patientOptions.find((x) => x.id === fd.patientId);
        const d = doctorOptions.find((x) => x.id === fd.doctorId);
        result = await appointmentService.create(
          {
            ...base,
            patientId: fd.patientId,
            doctorId: fd.doctorId,
            patientName: p?.fullName || "Patient",
            doctorName: d?.fullName || "Doctor",
          },
          { preferLocal: false }
        );
      }
      setAppointments(result.items);
      setOffline(result.offline);
      addToast("Appointment added", "success");
      setShowModal(false);
    } catch (err) {
      console.error("[AppointmentsPage] create:", err);
      addToast("Could not save appointment", "error");
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Scheduled: { color: "bg-blue-500/10 text-blue-400 border-blue-500/30", icon: Clock },
      Confirmed: { color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", icon: BadgeCheck },
      Completed: { color: "bg-green-500/10 text-green-400 border-green-500/30", icon: BadgeCheck },
      Cancelled: { color: "bg-red-500/10 text-red-400 border-red-500/30", icon: X },
      NoShow: { color: "bg-slate-500/10 text-slate-400 border-slate-500/30", icon: X },
    };
    const badge = badges[status] || badges.Scheduled;
    const Icon = badge.icon;
    return (
      <div
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.color}`}
      >
        {Icon ? <Icon className="h-3 w-3" /> : null}
        {status}
      </div>
    );
  };

  const columns = [
    {
      key: "startAtUtc",
      label: "Date & time",
      render: (row) => new Date(row.startAtUtc).toLocaleString(),
    },
    { key: "patientName", label: "Patient" },
    { key: "doctorName", label: "Doctor" },
    { key: "status", label: "Status", render: (row) => getStatusBadge(row.status) },
    {
      key: "notes",
      label: "Notes",
      render: (row) => row.reason || row.notes || "—",
    },
    { key: "id", label: "ID", render: (row) => `${String(row.id).slice(0, 8)}…` },
  ];

  return (
    <div className="space-y-6">
      {offline && (
        <OfflineBanner onRetry={load}>
          Showing appointments from this browser. Add rows below; they are stored locally until the API works.
        </OfflineBanner>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Appointments</h1>
          <p className="text-slate-400">Schedule visits. Online mode uses real patient & doctor IDs from the API.</p>
        </div>
        <Button onClick={openModal} className="shrink-0">
          Add appointment
        </Button>
      </div>

      <Table
        data={appointments}
        columns={columns}
        loading={loading}
        emptyMessage={loading ? "Loading…" : "No appointments yet."}
        className="shadow-xl"
      />

      <Modal
        isOpen={showModal}
        title={offline ? "New appointment (demo)" : "New appointment"}
        onClose={() => setShowModal(false)}
        onConfirm={handleSubmit(onSubmit)}
        loading={saving}
        confirmText="Save"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Start *
            </label>
            <input type="datetime-local" {...register("startLocal", { required: true })} className={inputClass} />
          </div>

          {offline ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Patient name *
                </label>
                <input {...register("patientName", { required: true })} className={inputClass} placeholder="Jane Doe" />
                {errors.patientName && <p className="mt-1 text-sm text-red-400">Required</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Doctor name *
                </label>
                <input
                  {...register("doctorName", { required: true })}
                  className={inputClass}
                  placeholder="Dr. Smith"
                />
                {errors.doctorName && <p className="mt-1 text-sm text-red-400">Required</p>}
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Patient *
                </label>
                <select {...register("patientId", { required: true })} className={inputClass}>
                  <option value="">Select patient…</option>
                  {patientOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
                {errors.patientId && <p className="mt-1 text-sm text-red-400">Pick a patient</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Doctor *
                </label>
                <select {...register("doctorId", { required: true })} className={inputClass}>
                  <option value="">Select doctor…</option>
                  {doctorOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
                {errors.doctorId && <p className="mt-1 text-sm text-red-400">Pick a doctor</p>}
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Reason / notes</label>
            <input {...register("reason")} className={inputClass} placeholder="Check-up, follow-up…" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
