import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { MapPin, Briefcase, Phone, Lock } from "lucide-react";
import api, { errMsg, getMeta, money } from "../api";
import { useAuth } from "../context/AuthContext";
import { CategoryIcon, EmptyState, PageLoader, Spinner, VerifiedBadge } from "../components/ui";

export default function ProviderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [areas, setAreas] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

  useEffect(() => {
    getMeta().then((m) => setAreas(m.areas)).catch(() => {});
    api.get(`/providers/${id}`).then((r) => setProvider(r.data.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const onSubmit = async (form) => {
    setBusy(true);
    try {
      const { data } = await api.post("/bookings", { ...form, providerId: id });
      toast.success(`Booking ${data.data.trackingNumber} created`);
      navigate(`/bookings/${data.data._id}`);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Provider not available" text={error} action={<Link to="/providers" className="btn btn-primary">Browse providers</Link>} /></div>;
  if (!provider) return <PageLoader />;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card h-fit p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-600 font-display text-2xl font-bold text-white">{provider.user.name.replace(/^Dr\.\s*/, "").charAt(0)}</span>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{provider.user.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-brand-700"><CategoryIcon name={provider.category} className="h-4 w-4" />{provider.category}</span>
              <VerifiedBadge />
            </div>
          </div>
        </div>
        <p className="mt-6 leading-7 text-slate-600">{provider.description}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: MapPin, label: "Service area", value: provider.area },
            { icon: Briefcase, label: "Experience", value: `${provider.experience} years` },
            { icon: Phone, label: "Contact", value: provider.phone },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Icon className="h-3.5 w-3.5" />{label}</dt>
              <dd className="mt-1 font-bold text-brand-950">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="card h-fit p-6 lg:sticky lg:top-24">
        <p className="text-sm text-slate-500">Price per visit</p>
        <p className="font-display text-3xl font-extrabold text-brand-950">{money(provider.price)}</p>

        {!user ? (
          <div className="mt-5 rounded-xl bg-brand-50 p-4 text-center">
            <Lock className="mx-auto h-6 w-6 text-brand-600" />
            <p className="mt-2 text-sm font-semibold text-brand-900">Log in as a customer to book this provider.</p>
            <div className="mt-3 flex justify-center gap-2">
              <Link to="/login" state={{ from: `/providers/${id}` }} className="btn btn-primary">Log in</Link>
              <Link to="/register" className="btn btn-outline">Sign up</Link>
            </div>
          </div>
        ) : user.role !== "customer" ? (
          <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-800">Only customer accounts can create bookings. You are signed in as a {user.role}.</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="date">Date</label>
                <input id="date" type="date" min={today} className="input" {...register("date", { required: "Pick a date", validate: (v) => v >= today || "Choose today or later" })} />
                {errors.date && <p className="field-error">{errors.date.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="time">Time</label>
                <input id="time" type="time" className="input" {...register("time", { required: "Pick a time" })} />
                {errors.time && <p className="field-error">{errors.time.message}</p>}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="area">Your area</label>
              <select id="area" className="input" defaultValue="" {...register("area", { required: "Choose your area" })}>
                <option value="" disabled>Select area</option>
                {areas.map((a) => <option key={a}>{a}</option>)}
              </select>
              {errors.area && <p className="field-error">{errors.area.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="address">Full address</label>
              <input id="address" className="input" placeholder="House, street, landmark" {...register("address", { required: "Enter the service address", minLength: { value: 5, message: "Add a few more details" } })} />
              {errors.address && <p className="field-error">{errors.address.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="notes">What needs to be done? (optional)</label>
              <textarea id="notes" rows={3} maxLength={300} className="input" placeholder="Kitchen tap is leaking under the sink" {...register("notes")} />
            </div>
            <button className="btn btn-primary w-full !py-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Request booking</button>
            <p className="text-center text-xs text-slate-500">You pay from your wallet after the booking is created.</p>
          </form>
        )}
      </div>
    </div>
  );
}
