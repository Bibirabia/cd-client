import { Link } from "react-router-dom";
import { MapPin, Briefcase } from "lucide-react";
import { CategoryIcon, VerifiedBadge } from "./ui";
import { money } from "../api";

export default function ProviderCard({ provider }) {
  const name = provider.user?.name || "Provider";
  return (
    <Link to={`/providers/${provider._id}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-600 font-display text-lg font-bold text-white">{name.replace(/^Dr\.\s*/, "").charAt(0)}</span>
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-brand-950">{name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700"><CategoryIcon name={provider.category} className="h-4 w-4" />{provider.category}</span>
            <VerifiedBadge />
          </div>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-slate-500">{provider.description}</p>
      <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{provider.area}</span>
        <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{provider.experience} yrs</span>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">From <span className="font-display text-lg font-bold text-brand-950">{money(provider.price)}</span></p>
        <span className="text-sm font-bold text-brand-600 group-hover:text-brand-700">View and book</span>
      </div>
    </Link>
  );
}
