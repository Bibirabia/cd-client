import { Link } from "react-router-dom";
import {
  Wrench, Zap, Snowflake, Sparkles, PaintRoller, Hammer, HeartPulse, Activity, TestTube, Stethoscope,
  BadgeCheck, Loader2, ChevronLeft, ChevronRight, X, Inbox, Briefcase,
} from "lucide-react";

const ICONS = {
  Plumbing: Wrench, Electrician: Zap, "AC Repair": Snowflake, "Home Cleaning": Sparkles, Painting: PaintRoller,
  Carpentry: Hammer, "Home Nursing": HeartPulse, Physiotherapy: Activity, "Lab Sample Collection": TestTube, "Doctor Home Visit": Stethoscope,
};
export const CategoryIcon = ({ name, className = "h-5 w-5" }) => {
  const Icon = ICONS[name] || Briefcase;
  return <Icon className={className} />;
};

export const Logo = ({ light = false }) => (
  <Link to="/" className="flex items-center gap-2.5">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 shadow-sm shadow-brand-700/30">
      <svg viewBox="0 0 64 64" className="h-6 w-6"><path d="M20 40c4 6 20 6 24-2 3-7-6-9-12-11-6-2-10-5-7-10 3-6 16-5 21 1" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg>
    </span>
    <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-brand-950"}`}>Sahulat</span>
  </Link>
);

export const Spinner = ({ className = "h-5 w-5" }) => <Loader2 className={`animate-spin ${className}`} />;

export const PageLoader = ({ label = "Loading..." }) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-500">
    <Spinner className="h-8 w-8 text-brand-600" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const EmptyState = ({ title, text, action }) => (
  <div className="card flex flex-col items-center px-6 py-14 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Inbox className="h-7 w-7" /></span>
    <h3 className="mt-4 text-lg font-bold">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

const BADGE = {
  Requested: "bg-amber-50 text-amber-800 ring-amber-200",
  Accepted: "bg-sky-50 text-sky-800 ring-sky-200",
  "On the Way": "bg-indigo-50 text-indigo-800 ring-indigo-200",
  "In Progress": "bg-violet-50 text-violet-800 ring-violet-200",
  Completed: "bg-brand-50 text-brand-800 ring-brand-200",
  Cancelled: "bg-red-50 text-red-700 ring-red-200",
  Pending: "bg-amber-50 text-amber-800 ring-amber-200",
  Approved: "bg-brand-50 text-brand-800 ring-brand-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
  Paid: "bg-brand-50 text-brand-800 ring-brand-200",
  Unpaid: "bg-slate-100 text-slate-600 ring-slate-200",
  Refunded: "bg-sky-50 text-sky-800 ring-sky-200",
};
export const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${BADGE[status] || BADGE.Unpaid}`}>{status}</span>
);

export const VerifiedBadge = ({ className = "" }) => (
  <span title="Verified by Sahulat" className={`inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200 ${className}`}>
    <BadgeCheck className="h-3.5 w-3.5" /> Verified
  </span>
);

export const StatCard = ({ icon: Icon, label, value, tone = "green" }) => {
  const tones = { green: "bg-brand-50 text-brand-700", amber: "bg-amber-50 text-amber-700", sky: "bg-sky-50 text-sky-700", red: "bg-red-50 text-red-600", violet: "bg-violet-50 text-violet-700" };
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-500">{label}</p>
        <p className="font-display text-2xl font-extrabold text-brand-950">{value}</p>
      </div>
    </div>
  );
};

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Pagination = ({ meta, onPage }) => {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-between gap-3 text-sm">
      <p className="text-slate-500">Page {meta.page} of {meta.pages} ({meta.total} results)</p>
      <div className="flex gap-2">
        <button className="btn btn-outline !px-3" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
        <button className="btn btn-outline !px-3" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
};

export const Modal = ({ open, onClose, title, children, wide = false }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-brand-950/50 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className={`card w-full ${wide ? "max-w-2xl" : "max-w-md"} p-6 shadow-2xl`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmModal = ({ open, title, message, confirmText = "Confirm", danger = false, loading = false, onConfirm, onCancel, children }) => (
  <Modal open={open} onClose={onCancel} title={title}>
    <p className="text-sm text-slate-600">{message}</p>
    {children}
    <div className="mt-6 flex justify-end gap-2">
      <button className="btn btn-outline" onClick={onCancel} disabled={loading}>Keep as is</button>
      <button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} disabled={loading}>
        {loading && <Spinner className="h-4 w-4" />} {confirmText}
      </button>
    </div>
  </Modal>
);
