const inputClass =
  "w-full rounded-lg border border-slate-700/80 bg-slate-950/40 px-3 py-2.5 text-slate-100 outline-none transition-[border,box-shadow] duration-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/25";

/**
 * Doctor fields — receives register + errors from parent useForm.
 */
export default function DoctorForm({ register, errors, isEditing = false, offlineMode = false, className = "" }) {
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
            placeholder="Dr. Jane Smith"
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
            placeholder="doctor@clinic.com"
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
              Password *
            </label>
            <input
              {...register("password", {
                required: "Password is required for new doctors",
                minLength: { value: 8, message: "At least 8 characters" },
              })}
              type="password"
              autoComplete="new-password"
              className={inputClass}
              placeholder="Min. 8 characters"
            />
            {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
          </div>
        )}

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Specialty *
          </label>
          <input
            {...register("specialization", { required: "Specialty is required" })}
            className={inputClass}
            placeholder="e.g. Cardiology"
          />
          {errors.specialization && (
            <p className="mt-1 text-sm text-red-400">{errors.specialization.message}</p>
          )}
        </div>
      </div>
    </div>
  );
}
