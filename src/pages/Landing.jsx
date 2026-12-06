import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, ShieldCheck, Wallet, MapPinned, Check, Phone, Mail, MapPin, BadgeCheck, ClipboardCheck, UserCheck, CalendarCheck, Truck } from "lucide-react";
import api, { getMeta, money } from "../api";
import { CategoryIcon, Spinner } from "../components/ui";
import ProviderCard from "../components/ProviderCard";

const STEPS = ["Requested", "Accepted", "On the Way", "In Progress", "Completed"];

function TrackerCard() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-3 rounded-[2rem] bg-brand-400/20 blur-2xl" />
      <div className="card relative p-6 shadow-2xl shadow-brand-950/30">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Example booking</p>
            <p className="font-display text-2xl font-extrabold text-brand-950">SH-2026-0001</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 ring-1 ring-inset ring-indigo-200">On the Way</span>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 font-display font-bold text-white">A</span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-bold text-brand-950">Ahmed Raza <BadgeCheck className="h-4 w-4 text-brand-600" /></p>
            <p className="text-xs text-slate-500">Plumbing, Gulshan-e-Iqbal</p>
          </div>
          <p className="font-display font-bold text-brand-950">Rs. 1,500</p>
        </div>

        <ol className="mt-6 space-y-0">
          {STEPS.map((s, i) => {
            const done = i <= 2;
            return (
              <li key={s} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-white ${done ? "bg-brand-600" : "bg-slate-200"} ${i === 2 ? "ring-4 ring-brand-100" : ""}`}>
                    {done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  {i < STEPS.length - 1 && <span className={`h-6 w-0.5 ${i < 2 ? "bg-brand-500" : "bg-slate-200"}`} />}
                </div>
                <p className={`pt-0.5 text-sm ${done ? "font-bold text-brand-950" : "text-slate-400"}`}>{s}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-brand-800"><Wallet className="h-4 w-4" /> Paid from wallet</span>
          <span className="font-bold text-brand-800">Receipt ready</span>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [meta, setMeta] = useState({ categories: [], areas: [] });
  const [featured, setFeatured] = useState(null);
  const [q, setQ] = useState({ search: "", category: "", area: "" });

  useEffect(() => {
    getMeta().then(setMeta).catch(() => {});
    api.get("/providers", { params: { limit: 4 } }).then((r) => setFeatured(r.data.data)).catch(() => setFeatured([]));
  }, []);

  // Scroll to a section when arriving with /#how, /#contact etc.
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 150);
  }, [hash]);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/providers?${new URLSearchParams(Object.entries(q).filter(([, v]) => v))}`);
  };

  const how = [
    { icon: Search, title: "Find a verified provider", text: "Filter by service and area. Every provider you see has passed document checks." },
    { icon: CalendarCheck, title: "Pick a date and time", text: "Share your address and any notes. You get a tracking number such as SH-2026-0001." },
    { icon: Truck, title: "Follow the visit", text: "Watch your booking move from accepted, to on the way, to in progress, to completed." },
    { icon: Wallet, title: "Pay from your wallet", text: "Pay once, safely. Duplicate charges are blocked and your receipt is saved." },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-900">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.08] !text-white sm:text-5xl lg:text-6xl">
              Trusted help for your home and health, booked in a minute.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100">
              Plumbers, electricians, cleaners, nurses and doctors across Karachi. Every provider is verified before you see them.
            </p>

            <form onSubmit={submit} id="search" className="mt-8 grid gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-brand-950/20 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input !border-transparent !pl-9" placeholder="Try &quot;leak&quot; or a name" aria-label="Search services"
                  value={q.search} onChange={(e) => setQ({ ...q, search: e.target.value })} />
              </div>
              <select className="input !border-transparent" aria-label="Service" value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value })}>
                <option value="">All services</option>
                {meta.categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select className="input !border-transparent" aria-label="Area" value={q.area} onChange={(e) => setQ({ ...q, area: e.target.value })}>
                <option value="">Any area</option>
                {meta.areas.map((a) => <option key={a}>{a}</option>)}
              </select>
              <button className="btn btn-primary !py-3">Search</button>
            </form>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-brand-100">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-300" /> Verified providers only</span>
              <span className="flex items-center gap-2"><MapPinned className="h-4 w-4 text-brand-300" /> Live booking status</span>
              <span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-brand-300" /> Wallet receipts</span>
            </div>
          </div>
          <TrackerCard />
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">Popular services</h2>
        <p className="mt-2 max-w-xl text-slate-500">Choose a service to see the verified professionals who offer it near you.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {meta.categories.map((c) => (
            <Link key={c} to={`/providers?category=${encodeURIComponent(c)}`}
              className="card group flex flex-col items-start gap-3 p-4 transition hover:border-brand-400 hover:bg-brand-50/50">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white"><CategoryIcon name={c} className="h-5 w-5" /></span>
              <span className="text-sm font-bold text-brand-950">{c}</span>
            </Link>
          ))}
          {meta.categories.length === 0 && <div className="col-span-full flex justify-center py-8 text-brand-600"><Spinner /></div>}
        </div>
      </section>

      {/* Featured providers */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold">Featured verified providers</h2>
              <p className="mt-2 text-slate-500">Approved by the Sahulat team after reviewing their documents.</p>
            </div>
            <Link to="/providers" className="btn btn-outline">See all providers</Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured === null && <div className="col-span-full flex justify-center py-10 text-brand-600"><Spinner className="h-7 w-7" /></div>}
            {featured?.map((p) => <ProviderCard key={p._id} provider={p} />)}
            {featured?.length === 0 && <p className="col-span-full rounded-xl bg-slate-50 py-10 text-center text-sm text-slate-500">No verified providers yet. Run the seed script or approve a provider from the admin dashboard.</p>}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">How Sahulat works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {how.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card relative p-6">
              <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-brand-100">{i + 1}</span>
              <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white"><Icon className="h-5 w-5" /></span>
              <h3 className="relative mt-4 text-lg font-bold">{title}</h3>
              <p className="relative mt-1.5 text-sm leading-6 text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-20 bg-brand-950 py-16 text-brand-100">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold !text-white">Everyday services should not need a phone book.</h2>
            <p className="mt-4 leading-7 text-brand-200">
              Sahulat connects families with skilled home and health professionals. Customers get clear prices, a tracking number and a receipt.
              Providers get a steady flow of verified customers and a simple way to manage their work.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
              <UserCheck className="h-6 w-6 text-brand-300" />
              <h3 className="mt-3 text-lg font-bold !text-white">For customers</h3>
              <p className="mt-1 text-sm text-brand-200">Compare verified providers, book a slot and pay from your wallet.</p>
              <Link to="/register" className="mt-4 inline-block text-sm font-bold text-white underline underline-offset-4">Create a customer account</Link>
            </div>
            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
              <ClipboardCheck className="h-6 w-6 text-brand-300" />
              <h3 className="mt-3 text-lg font-bold !text-white">For providers</h3>
              <p className="mt-1 text-sm text-brand-200">Upload your documents, get verified and accept bookings near you.</p>
              <Link to="/register?role=provider" className="mt-4 inline-block text-sm font-bold text-white underline underline-offset-4">Become a provider</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">Contact us</h2>
        <p className="mt-2 text-slate-500">Questions about a booking or becoming a provider? Reach the team here.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: Phone, label: "Call or WhatsApp", value: "+92 300 0000000" },
            { icon: Mail, label: "Email", value: "support@sahulat.pk" },
            { icon: MapPin, label: "Office", value: "Saylani IT Hub, Karachi" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
              <div><p className="text-sm text-slate-500">{label}</p><p className="font-bold text-brand-950">{value}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl bg-brand-600 p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-2xl font-extrabold !text-white">Ready to book your first service?</h3>
            <p className="mt-1 text-brand-100">New accounts start with a simulated wallet balance of {money(5000)}.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/register" className="btn bg-white !text-brand-800 hover:bg-brand-50">Create account</Link>
            <Link to="/login" className="btn border border-white/40 text-white hover:bg-white/10">Log in</Link>
          </div>
        </div>
      </section>
    </>
  );
}
