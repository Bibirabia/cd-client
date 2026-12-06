import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import api, { getMeta } from "../api";
import { EmptyState, PageLoader, Pagination } from "../components/ui";
import ProviderCard from "../components/ProviderCard";

export default function Providers() {
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState({ categories: [], areas: [] });
  const [data, setData] = useState({ items: [], pageInfo: null });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("search") || "");

  const category = params.get("category") || "";
  const area = params.get("area") || "";
  const query = params.get("search") || "";
  const page = Number(params.get("page") || 1);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  useEffect(() => { getMeta().then(setMeta).catch(() => {}); }, []);

  // Typing in the search box updates the URL after a short pause.
  useEffect(() => {
    const t = setTimeout(() => search !== query && setParam("search", search.trim()), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    setLoading(true);
    api.get("/providers", { params: { category, area, search: query, page, limit: 9 } })
      .then((r) => setData({ items: r.data.data, pageInfo: r.data.meta }))
      .catch(() => setData({ items: [], pageInfo: null }))
      .finally(() => setLoading(false));
  }, [category, area, query, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Find a verified provider</h1>
      <p className="mt-2 text-slate-500">Only providers approved by the Sahulat team appear here.</p>

      <div className="card mt-6 grid gap-3 p-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder="Search by name or problem" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" aria-label="Service" value={category} onChange={(e) => setParam("category", e.target.value)}>
          <option value="">All services</option>
          {meta.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" aria-label="Area" value={area} onChange={(e) => setParam("area", e.target.value)}>
          <option value="">Any area</option>
          {meta.areas.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>

      <div className="mt-6">
        {loading ? <PageLoader label="Finding providers..." /> : data.items.length === 0 ? (
          <EmptyState title="No providers match your search" text="Try a different service or area, or clear the filters." action={<button className="btn btn-primary" onClick={() => { setSearch(""); setParams({}); }}>Clear filters</button>} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <ProviderCard key={p._id} provider={p} />)}</div>
            <Pagination meta={data.pageInfo} onPage={(p) => setParam("page", String(p))} />
          </>
        )}
      </div>
    </div>
  );
}
