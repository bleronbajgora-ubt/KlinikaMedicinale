import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import http from "../services/http";
import { setAuth } from "../store/slices/authSlice";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });
  const [serverError, setServerError] = useState(null);

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const { data } = await http.post("/auth/login", values);
      dispatch(
        setAuth({
          user: { fullName: data.fullName, email: data.email, role: data.role },
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        })
      );
      navigate("/");
    } catch (err) {
      setServerError(err?.response?.data?.message || err?.message || "Login failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25" />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">MedixPro</h1>
          <p className="mt-1 text-sm text-slate-400">Sign in to your clinic workspace</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-8 shadow-xl backdrop-blur-sm transition-shadow duration-200 hover:shadow-2xl hover:shadow-black/20"
        >
          {serverError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/30 bg-red-950/50 px-3 py-2 text-sm text-red-200"
            >
              {serverError}
            </div>
          )}

          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Email
          </label>
          <input
            {...register("email")}
            autoComplete="email"
            className="mb-1 w-full rounded-lg border border-slate-700/80 bg-slate-950/50 px-3 py-2.5 text-slate-100 outline-none ring-indigo-500/0 transition-[border,box-shadow] duration-200 placeholder:text-slate-600 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30"
            placeholder="you@clinic.com"
          />
          {errors.email && <p className="mb-3 text-sm text-red-400">Enter a valid email</p>}

          <label className="mb-1 mt-4 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Password
          </label>
          <input
            type="password"
            {...register("password")}
            autoComplete="current-password"
            className="mb-1 w-full rounded-lg border border-slate-700/80 bg-slate-950/50 px-3 py-2.5 text-slate-100 outline-none transition-[border,box-shadow] duration-200 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30"
            placeholder="••••••••"
          />
          {errors.password && <p className="mb-4 text-sm text-red-400">At least 8 characters</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-900/30 transition-all duration-200 hover:bg-indigo-500 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
