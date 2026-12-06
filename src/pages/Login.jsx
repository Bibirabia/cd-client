import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth, homeFor } from "../context/AuthContext";
import { errMsg } from "../api";
import AuthShell from "../components/AuthShell";
import { Spinner } from "../components/ui";

const DEMO = [
  { label: "Customer", email: "customer@sahulat.pk", password: "Customer@123" },
  { label: "Provider", email: "provider@sahulat.pk", password: "Provider@123" },
  { label: "Admin", email: "admin@sahulat.pk", password: "Admin@12345" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async ({ email, password }) => {
    setBusy(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
      navigate(location.state?.from || homeFor(user.role), { replace: true });
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your bookings.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="you@example.com"
            {...register("email", { required: "Enter your email" })} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" className="input" placeholder="Your password"
            {...register("password", { required: "Enter your password" })} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <button className="btn btn-primary w-full !py-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Log in</button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-brand-300 bg-brand-50/60 p-4">
        <p className="text-sm font-semibold text-brand-900">Trying the demo?</p>
        <p className="mt-0.5 text-xs text-slate-500">Fill in a ready-made account (needs the seed data).</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" className="btn btn-outline !px-3 !py-1.5 !text-xs"
              onClick={() => { setValue("email", d.email); setValue("password", d.password); }}>{d.label}</button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        New to Sahulat? <Link to="/register" className="font-bold text-brand-700 hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
