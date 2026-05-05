const inputClass =
  "w-full rounded-lg border border-slate-700/80 bg-slate-950/40 px-3 py-2.5 text-slate-100 outline-none transition-[border,box-shadow] duration-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/25";

/**
 * Patient fields — receives register + errors from parent useForm (no FormProvider needed).
 */
export default function PatientForm({ register, errors, isEditing = false, offlineMode = false, className = "" }) {
  return (
    <div className={className}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Full name *
          </label>
          <input
            {...register("fullName", { required: "Name is required" })}
            className={inputClass}
            placeholder="Jane Doe"
          />
          {errors.fullName && <p className="mt-1 text-sm text-red-400">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Email *
          </label>
          <input
            {...register("email", { required: "Email is required" })}
            type="email"
            className={inputClass}
            placeholder="patient@email.com"
          />
          {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Phone</label>
          <input {...register("phone")} type="tel" className={inputClass} placeholder="+383 …" />
        </div>

        {!isEditing && !offlineMode && (
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Temporary password *
            </label>
            <input
              {...register("password", {
                required: "Password is required for new patients",
                minLength: { value: 8, message: "At least 8 characters" },
              })}
              type="password"
              autoComplete="new-password"
              className={inputClass}
              placeholder="Min. 8 characters"
            />
            {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
            <p className="mt-1 text-xs text-slate-500">Used when the server creates the login account.</p>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Gender</label>
          <select {...register("gender")} className={inputClass}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Date of birth *
          </label>
          <input
            {...register("dateOfBirth", { required: "Date of birth is required" })}
            type="date"
            className={inputClass}
          />
          {errors.dateOfBirth && <p className="mt-1 text-sm text-red-400">{errors.dateOfBirth.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Medical notes
          </label>
          <textarea
            {...register("medicalHistorySummary")}
            rows={3}
            className={`${inputClass} resize-y`}
            placeholder="Allergies, conditions, or short history (optional)"
          />
        </div>
      </div>
    </div>
  );
}
