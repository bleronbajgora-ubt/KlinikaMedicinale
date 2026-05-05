import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Table from "../components/ui/Table";
import { useToast } from "../components/ui/Toast";
import { PatientForm } from "../components/forms";
import * as patientService from "../services/patientService";
import OfflineBanner from "../components/ui/OfflineBanner";
import { Edit, Trash2 } from "lucide-react";

const emptyPatient = {
  fullName: "",
  email: "",
  phone: "",
  gender: "Male",
  dateOfBirth: "",
  password: "",
  medicalHistorySummary: "",
};

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const form = useForm({ defaultValues: emptyPatient });
  const { register, handleSubmit, formState: { errors }, reset } = form;

  const loadPatients = useCallback(async () => {
    setLoading(true);
    try {
      const result = await patientService.getAll();
      setPatients(result.items);
      setOffline(result.offline);
    } catch (err) {
      console.error("[PatientsPage] loadPatients:", err);
      addToast("Could not load patients", "error");
      const fallback = patientService.readPatientsLocal();
      setPatients(fallback);
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const openCreate = () => {
    setEditingPatient(null);
    reset(emptyPatient);
    setShowAddModal(true);
  };

  const onSubmitPatient = async (formData) => {
    try {
      setSubmitting(true);
      const opts = { preferLocal: offline };
      let result;
      if (editingPatient) {
        result = await patientService.update(editingPatient.id, formData, {
          ...opts,
          currentPatients: patients,
        });
        addToast("Patient updated", "success");
      } else {
        result = await patientService.create(formData, opts);
        addToast("Patient added", "success");
      }
      setPatients(result.items);
      setOffline(result.offline);
      reset(emptyPatient);
      setShowAddModal(false);
      setEditingPatient(null);
    } catch (err) {
      console.error("[PatientsPage] submit:", err);
      addToast("Something went wrong", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const deletePatient = async (patient) => {
    if (!confirm(`Remove ${patient.fullName} from the list?`)) return;
    try {
      const result = await patientService.remove(patient.id, {
        preferLocal: offline,
        currentPatients: patients,
      });
      setPatients(result.items);
      setOffline(result.offline);
      addToast("Patient removed", "success");
    } catch (err) {
      console.error("[PatientsPage] delete:", err);
      addToast("Could not remove patient", "error");
    }
  };

  const columns = [
    { key: "fullName", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone", render: (row) => row.phone || "—" },
    { key: "gender", label: "Gender" },
    {
      key: "dateOfBirth",
      label: "DOB",
      render: (row) => (row.dateOfBirth ? new Date(row.dateOfBirth).toLocaleDateString() : "—"),
    },
    { key: "id", label: "ID", render: (row) => `${String(row.id).slice(0, 8)}…` },
  ];

  const actions = (patient) => (
    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          setEditingPatient(patient);
          reset({
            fullName: patient.fullName || "",
            email: patient.email || "",
            phone: patient.phone || "",
            gender: patient.gender || "Male",
            dateOfBirth: patient.dateOfBirth?.split("T")[0] || "",
            password: "",
            medicalHistorySummary: patient.medicalHistorySummary || "",
          });
          setShowAddModal(true);
        }}
      >
        <Edit className="h-3 w-3" />
      </Button>
      <Button size="sm" variant="danger" onClick={() => deletePatient(patient)}>
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {offline && (
        <OfflineBanner onRetry={loadPatients}>
          New patients are saved in this browser until the API responds successfully.
        </OfflineBanner>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Patients</h1>
          <p className="text-slate-400">Create and manage patient records.</p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          Add patient
        </Button>
      </div>

      <Table
        data={patients}
        columns={columns}
        actions={actions}
        loading={loading}
        emptyMessage={loading ? "Loading…" : "No patients yet. Add your first patient."}
      />

      <Modal
        isOpen={showAddModal}
        title={editingPatient ? "Edit patient" : "New patient"}
        onClose={() => {
          setShowAddModal(false);
          setEditingPatient(null);
          reset(emptyPatient);
        }}
        onConfirm={handleSubmit(onSubmitPatient)}
        loading={submitting}
        confirmText={editingPatient ? "Save changes" : "Create patient"}
      >
        <PatientForm
          register={register}
          errors={errors}
          isEditing={!!editingPatient}
          offlineMode={offline}
        />
      </Modal>
    </div>
  );
}
