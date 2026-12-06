import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth, homeFor } from "../context/AuthContext";
import { errMsg } from "../api";
import AuthShell from "../components/AuthShell";
import { Spinner } from "../components/ui";

export default function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "provider" ? "provider" : "customer");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async ({ name, email, phone, password }) => {
    setBusy(true);
    try {
      const user = await signUp({ name, email, phone, password, role });
      toast.success(role === "provider" ? "Account created. Complete your profile to get verified." : "Account created. Rs. 5,000 welcome balance added.");
      navigate(role === "provider" ? "/provider/profile" : homeFor(user.role), { replace: true });
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
        {[["customer", "I need a service"], ["provider", "I offer a service"]].map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={role === value} onClick={() => setRole(value)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${role === value ? "bg-white text-brand-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>{label}</button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" autoComplete="name" {...register("name", { required: "Enter your full name", minLength: { value: 2, message: "Name is too short" } })} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" autoComplete="email" {...register("email", { required: "Enter your email", pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" } })} />
            {errors.email && <p className="field-error">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="phone">Mobile number</label>
            <input id="phone" className="input" placeholder="03001234567" autoComplete="tel" {...register("phone", { required: "Enter your mobile number", pattern: { value: /^(\+92|0)3\d{9}$/, message: "Use a format like 03001234567" } })} />
            {errors.phone && <p className="field-error">{errors.phone.message}</p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="input" autoComplete="new-password" {...register("password", { required: "Choose a password", minLength: { value: 6, message: "Use at least 6 characters" } })} />
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" className="input" autoComplete="new-password" {...register("confirm", { validate: (v) => v === watch("password") || "Passwords do not match" })} />
            {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
          </div>
        </div>
        <button className="btn btn-primary w-full !py-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Create {role} account</button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered? <Link to="/login" className="font-bold text-brand-700 hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
