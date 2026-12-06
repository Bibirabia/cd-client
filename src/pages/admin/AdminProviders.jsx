import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, FileText, MapPin, Phone, Mail } from "lucide-react";
import api, { errMsg, formatDate, money, openDocument } from "../../api";
import { EmptyState, Modal, PageHeader, PageLoader, Pagination, Spinner, StatusBadge, VerifiedBadge } from "../../components/ui";

const TABS = ["", "Pending", "Approved", "Rejected"];

export default function AdminProviders() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => { const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400); return () => clearTimeout(t); }, [search]);

  const load = useCallback(() => {
    api.get("/admin/providers", { params: { status, search: query, page, limit: 8 } })
      .then((r) => setList({ items: r.data.data, meta: r.data.meta }))
      .catch((e) => { toast.error(errMsg(e)); setList({ items: [], meta: null }); });
  }, [status, query, page]);
  useEffect(load, [load]);

  const open = async (id) => {
    setReason("");
    try { setSelected((await api.get(`/admin/providers/${id}`)).data.data); } catch (e) { toast.error(errMsg(e)); }
  };

  const decide = async (decision) => {
    setBusy(decision);
    try {
      const { data } = await api.patch(`/admin/providers/${selected._id}/verify`, { status: decision, reason });
      toast.success(data.message);
      setSelected(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <PageHeader title="Provider reviews" subtitle="Check documents, then approve or reject each application." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200">
          {TABS.map((t) => (
            <button key={t || "all"} onClick={() => { setParams(t ? { status: t } : {}); setPage(1); }}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${status === t ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>{t || "All"}</button>
          ))}
        </div>
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder="Search name, email or service" aria-label="Search providers" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {!list ? <PageLoader /> : list.items.length === 0 ? <EmptyState title="No providers found" text="Try another status or search term." /> : (
        <>
          <div className="card divide-y divide-slate-100">
            {list.items.map((p) => (
              <div key={p._id} className="flex flex-wrap items-center gap-4 p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 font-display font-bold text-white">{p.user.name.replace(/^Dr\.\s*/, "").charAt(0)}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-bold text-brand-950">{p.user.name} {p.status === "Approved" && <VerifiedBadge />}</p>
                  <p className="text-sm text-slate-500">{p.category} in {p.area}. {p.documents.length} document{p.documents.length !== 1 && "s"}</p>
                </div>
                <StatusBadge status={p.status} />
                <button className="btn btn-outline" onClick={() => open(p._id)}>Review</button>
              </div>
            ))}
          </div>
          <Pagination meta={list.meta} onPage={setPage} />
        </>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Review provider" wide>
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xl font-extrabold text-brand-950">{selected.user.name}</p>
                <p className="text-sm font-semibold text-brand-700">{selected.category}</p>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <p className="text-sm leading-6 text-slate-600">{selected.description}</p>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" />{selected.user.email}</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" />{selected.phone}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />{selected.area}</p>
              <p className="text-slate-600">{selected.experience} years experience, {money(selected.price)} per visit</p>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-brand-950">Uploaded documents</p>
              {selected.documents.length === 0 ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">No documents uploaded. A provider cannot be approved without documents.</p> : (
                <ul className="space-y-2">
                  {selected.documents.map((d) => (
                    <li key={d._id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                      <FileText className="h-5 w-5 text-brand-600" />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{d.name} <span className="font-normal text-slate-400">({formatDate(d.uploadedAt)})</span></span>
                      <button className="btn btn-outline !px-3 !py-1.5" onClick={() => openDocument(d.url)}>Open</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label className="label" htmlFor="reason">Reason (required when rejecting)</label>
              <textarea id="reason" rows={2} className="input" placeholder="Example: the CNIC image is blurry" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
            </div>

            <div className="flex justify-end gap-2">
              <button className="btn btn-danger" disabled={!!busy || !reason.trim()} onClick={() => decide("Rejected")}>{busy === "Rejected" && <Spinner className="h-4 w-4" />} Reject</button>
              <button className="btn btn-primary" disabled={!!busy || selected.documents.length === 0} onClick={() => decide("Approved")}>{busy === "Approved" && <Spinner className="h-4 w-4" />} Approve and verify</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
