import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg, formatDate, getMeta, money } from "../../api";
import { EmptyState, PageHeader, PageLoader, Pagination, StatusBadge } from "../../components/ui";

const STATUSES = ["Requested", "Accepted", "On the Way", "In Progress", "Completed", "Cancelled"];

export default function AdminBookings() {
  const [meta, setMeta] = useState({ categories: [], areas: [] });
  const [filters, setFilters] = useState({ status: "", category: "", area: "" });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);

  useEffect(() => { getMeta().then(setMeta).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400); return () => clearTimeout(t); }, [search]);

  useEffect(() => {
    setList(null);
    api.get("/admin/bookings", { params: { ...filters, search: query, page, limit: 10 } })
      .then((r) => setList({ items: r.data.data, meta: r.data.meta }))
      .catch((e) => { toast.error(errMsg(e)); setList({ items: [], meta: null }); });
  }, [filters, query, page]);

  const setFilter = (k, v) => { setFilters({ ...filters, [k]: v }); setPage(1); };

  return (
    <>
      <PageHeader title="All bookings" subtitle="Search by tracking number and filter by status, service or area." />

      <div className="card mb-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder="Tracking number" aria-label="Search tracking number" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" aria-label="Status" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" aria-label="Category" value={filters.category} onChange={(e) => setFilter("category", e.target.value)}>
          <option value="">All categories</option>{meta.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" aria-label="Area" value={filters.area} onChange={(e) => setFilter("area", e.target.value)}>
          <option value="">All areas</option>{meta.areas.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>

      {!list ? <PageLoader /> : list.items.length === 0 ? <EmptyState title="No bookings found" text="Change or clear the filters to see more." /> : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>{["Tracking", "Customer", "Provider", "Service", "Area", "Date", "Amount", "Status", "Payment"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.items.map((b) => (
                  <tr key={b._id} className="hover:bg-brand-50/40">
                    <td className="px-4 py-3 font-bold"><Link className="text-brand-700 hover:underline" to={`/bookings/${b._id}`}>{b.trackingNumber}</Link></td>
                    <td className="px-4 py-3">{b.customer?.name}</td>
                    <td className="px-4 py-3">{b.provider?.user?.name}</td>
                    <td className="px-4 py-3">{b.category}</td>
                    <td className="px-4 py-3">{b.area}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(b.date)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{money(b.price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3"><StatusBadge status={b.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={list.meta} onPage={setPage} />
        </>
      )}
    </>
  );
}
