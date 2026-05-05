import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Table from "../components/ui/Table";
import { useToast } from "../components/ui/Toast";
import { DoctorForm } from "../components/forms";
import * as doctorService from "../services/doctorService";
import OfflineBanner from "../components/ui/OfflineBanner";
import { Edit, Trash2 } from "lucide-react";

const emptyDoctor = {
  fullName: "",
  email: "",
  phone: "",
  specialization: "",
  password: "",
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const form = useForm({ defaultValues: emptyDoctor });
  const { register, handleSubmit, formState: { errors }, reset } = form;

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const result = await doctorService.getAll();
      setDoctors(result.items);
      setOffline(result.offline);
    } catch (err) {
      console.error("[DoctorsPage] loadDoctors:", err);
      addToast("Could not load doctors", "error");
      setDoctors(doctorService.readDoctorsLocal());
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const openCreate = () => {
    setEditingDoctor(null);
    reset(emptyDoctor);
    setShowAddModal(true);
  };

  const onSubmitDoctor = async (formData) => {
    try {
      setSubmitting(true);
      const opts = { preferLocal: offline };
      let result;
      if (editingDoctor) {
        result = await doctorService.update(editingDoctor.id, formData, {
          ...opts,
          currentDoctors: doctors,
        });
        addToast("Doctor updated", "success");
      } else {
        result = await doctorService.create(formData, opts);
        addToast("Doctor added", "success");
      }
      setDoctors(result.items);
      setOffline(result.offline);
      reset(emptyDoctor);
      setShowAddModal(false);
      setEditingDoctor(null);
    } catch (err) {
      console.error("[DoctorsPage] submit:", err);
      addToast("Something went wrong", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteDoctor = async (doctor) => {
    if (!confirm(`Remove ${doctor.fullName} from the list?`)) return;
    try {
      const result = await doctorService.remove(doctor.id, {
        preferLocal: offline,
        currentDoctors: doctors,
      });
      setDoctors(result.items);
      setOffline(result.offline);
      addToast("Doctor removed", "success");
    } catch (err) {
      console.error("[DoctorsPage] delete:", err);
      addToast("Could not remove doctor", "error");
    }
  };

  const columns = [
    { key: "fullName", label: "Name" },
    { key: "email", label: "Email", render: (row) => row.email || "—" },
    { key: "phone", label: "Phone", render: (row) => row.phone || "—" },
    { key: "specialization", label: "Specialty" },
    {
      key: "isAvailable",
      label: "Available",
      render: (row) => (row.isAvailable !== false ? "Yes" : "No"),
    },
    { key: "id", label: "ID", render: (row) => `${String(row.id).slice(0, 8)}…` },
  ];

  const actions = (doctor) => (
    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          setEditingDoctor(doctor);
          reset({
            fullName: doctor.fullName || "",
            email: doctor.email || "",
            phone: doctor.phone || "",
            specialization: doctor.specialization || "",
            password: "",
          });
          setShowAddModal(true);
        }}
      >
        <Edit className="h-3 w-3" />
      </Button>
      <Button size="sm" variant="danger" onClick={() => deleteDoctor(doctor)}>
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {offline && (
        <OfflineBanner onRetry={loadDoctors}>
          Doctor records are kept in this browser until the API is available again.
        </OfflineBanner>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Doctors</h1>
          <p className="text-slate-400">Add specialists and keep their profiles up to date.</p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          Add doctor
        </Button>
      </div>

      <Table
        data={doctors}
        columns={columns}
        actions={actions}
        loading={loading}
        emptyMessage={loading ? "Loading…" : "No doctors yet."}
      />

      <Modal
        isOpen={showAddModal}
        title={editingDoctor ? "Edit doctor" : "New doctor"}
        onClose={() => {
          setShowAddModal(false);
          setEditingDoctor(null);
          reset(emptyDoctor);
        }}
        onConfirm={handleSubmit(onSubmitDoctor)}
        loading={submitting}
        confirmText={editingDoctor ? "Save changes" : "Create doctor"}
      >
        <DoctorForm
          register={register}
          errors={errors}
          isEditing={!!editingDoctor}
          offlineMode={offline}
        />
      </Modal>
    </div>
  );
}
