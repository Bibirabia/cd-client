import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Users, Briefcase, BadgeCheck, Hourglass, ClipboardList, Send, ThumbsUp, CheckCircle2, XCircle, Banknote, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg, getMeta, money } from "../../api";
import { PageHeader, PageLoader, StatCard } from "../../components/ui";

const COLORS = { Requested: "#f2b233", Accepted: "#38a3d8", "On the Way": "#6366f1", "In Progress": "#8b5cf6", Completed: "#1fa465", Cancelled: "#ef4444" };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [meta, setMeta] = useState({ categories: [], areas: [] });
  const [filters, setFilters] = useState({ category: "", area: "" });

  const load = useCallback(() => {
    api.get("/admin/stats", { params: filters }).then((r) => setStats(r.data.data)).catch((e) => toast.error(errMsg(e)));
  }, [filters]);

  useEffect(() => { getMeta().then(setMeta).catch(() => {}); }, []);
  useEffect(load, [load]);

  if (!stats) return <PageLoader label="Crunching the numbers..." />;

  const s = stats.bookingsByStatus;
  const statusData = Object.keys(COLORS).map((name) => ({ name, value: s[name] || 0 })).filter((d) => d.value > 0);

  return (
    <>
      <PageHeader title="Platform overview" subtitle="Live numbers from your MongoDB database."
        action={<button className="btn btn-outline" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>} />

      {stats.pendingProviders > 0 && (
        <Link to="/admin/providers?status=Pending" className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900 ring-1 ring-inset ring-amber-200 hover:bg-amber-100">
          <span className="flex items-center gap-2"><Hourglass className="h-5 w-5" /> {stats.pendingProviders} provider application{stats.pendingProviders > 1 ? "s are" : " is"} waiting for review</span>
          <span className="underline underline-offset-4">Review now</span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total customers" value={stats.customers} />
        <StatCard icon={Briefcase} label="Total providers" value={stats.providers} tone="sky" />
        <StatCard icon={BadgeCheck} label="Verified providers" value={stats.verifiedProviders} />
        <StatCard icon={Hourglass} label="Pending applications" value={stats.pendingProviders} tone="amber" />
      </div>

      <div className="card mt-8 flex flex-wrap items-center gap-3 p-4">
        <p className="mr-auto font-display text-lg font-bold">Booking analytics</p>
        <select className="input !w-auto" aria-label="Filter by category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {meta.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input !w-auto" aria-label="Filter by area" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })}>
          <option value="">All areas</option>
          {meta.areas.map((a) => <option key={a}>{a}</option>)}
        </select>
        {(filters.category || filters.area) && <button className="btn btn-ghost" onClick={() => setFilters({ category: "", area: "" })}>Clear</button>}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total bookings" value={stats.totalBookings} />
        <StatCard icon={Send} label="Requested" value={s.Requested || 0} tone="amber" />
        <StatCard icon={ThumbsUp} label="Accepted" value={s.Accepted || 0} tone="sky" />
        <StatCard icon={CheckCircle2} label="Completed" value={s.Completed || 0} />
        <StatCard icon={XCircle} label="Cancelled" value={s.Cancelled || 0} tone="red" />
        <StatCard icon={Banknote} label={`Simulated revenue (${stats.paidBookings} payments)`} value={money(stats.revenue)} tone="violet" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-lg font-bold">Bookings by category</h2>
          {stats.byCategory.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">No bookings match these filters.</p> : (
            <div className="mt-4 h-72">
              <ResponsiveContainer>
                <BarChart data={stats.byCategory} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip cursor={{ fill: "#effcf4" }} />
                  <Bar dataKey="bookings" fill="#14854f" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-lg font-bold">Bookings by status</h2>
          {statusData.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">No bookings match these filters.</p> : (
            <div className="mt-4 h-72">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3}>
                    {statusData.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="text-lg font-bold">Bookings by area</h2>
          {stats.byArea.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">No bookings match these filters.</p> : (
            <div className="mt-4 h-72">
              <ResponsiveContainer>
                <BarChart data={stats.byArea}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={70} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip cursor={{ fill: "#effcf4" }} />
                  <Bar dataKey="bookings" fill="#1fa465" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
