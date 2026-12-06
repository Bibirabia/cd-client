import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ClipboardList, Clock, CheckCircle2, Wallet, RefreshCw, MapPin, Calendar } from "lucide-react";
import api, { errMsg, formatDate, formatTime, money } from "../api";
import { useAuth } from "../context/AuthContext";
import { ConfirmModal, EmptyState, PageHeader, PageLoader, StatCard, StatusBadge } from "../components/ui";

const FILTERS = ["All", "Requested", "Accepted", "On the Way", "In Progress", "Completed", "Cancelled"];
// Provider's next step for each status (the server checks the same rules).
const NEXT = { Accepted: "On the Way", "On the Way": "In Progress", "In Progress": "Completed" };
const NEXT_LABEL = { Accepted: "I'm on the way", "On the Way": "Start work", "In Progress": "Mark completed" };

// Used by both the customer dashboard and the provider dashboard.
export default function MyBookings() {
  const { user } = useAuth();
  const isProvider = user.role === "provider";
  const [bookings, setBookings] = useState(null);
  const [balance, setBalance] = useState(null);
  const [filter, setFilter] = useState("All");
  const [reject, setReject] = useState(null);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    api.get("/bookings/my").then((r) => setBookings(r.data.data)).catch((e) => { toast.error(errMsg(e)); setBookings([]); });
    if (!isProvider) api.get("/wallet").then((r) => setBalance(r.data.data.balance)).catch(() => {});
  }, [isProvider]);

  useEffect(load, [load]);

  const changeStatus = async (booking, status) => {
    setBusyId(booking._id);
    try {
      await api.patch(`/bookings/${booking._id}/status`, { status });
      toast.success(`${booking.trackingNumber} is now ${status}`);
      setReject(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId("");
    }
  };

  if (!bookings) return <PageLoader label="Loading your bookings..." />;

  const shown = filter === "All" ? bookings : bookings.filter((b) => b.status === filter);
  const active = bookings.filter((b) => ["Requested", "Accepted", "On the Way", "In Progress"].includes(b.status)).length;
  const done = bookings.filter((b) => b.status === "Completed").length;

  return (
    <>
      <PageHeader
        title={isProvider ? "Assigned bookings" : `Hello, ${user.name.split(" ")[0]}`}
        subtitle={isProvider ? "Accept requests and keep customers updated." : "Track your bookings and payments."}
        action={<button className="btn btn-outline" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ClipboardList} label="Total bookings" value={bookings.length} />
        <StatCard icon={Clock} label="Active" value={active} tone="amber" />
        <StatCard icon={CheckCircle2} label="Completed" value={done} tone="sky" />
        {!isProvider && <StatCard icon={Wallet} label="Wallet balance" value={balance === null ? "..." : money(balance)} tone="violet" />}
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${filter === f ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand-400"}`}>{f}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          title={bookings.length === 0 ? "No bookings yet" : `No ${filter.toLowerCase()} bookings`}
          text={isProvider ? "New requests from customers will appear here. Make sure your profile is approved." : "Find a verified provider and book your first service."}
          action={!isProvider && <Link to="/providers" className="btn btn-primary">Find providers</Link>}
        />
      ) : (
        <div className="space-y-3">
          {shown.map((b) => (
            <div key={b._id} className="card p-4 transition hover:border-brand-300 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <Link to={`/bookings/${b._id}`} className="min-w-0 flex-1">
                  <p className="font-display text-lg font-extrabold text-brand-950">{b.trackingNumber}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-600">
                    {b.category} with {isProvider ? b.customer?.name : b.provider?.user?.name}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatDate(b.date)}, {formatTime(b.time)}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{b.area}</span>
                  </p>
                </Link>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={b.status} />
                  <p className="font-display font-bold text-brand-950">{money(b.price)}</p>
                  <StatusBadge status={b.paymentStatus} />
                </div>
              </div>

              {isProvider && (b.status === "Requested" || NEXT[b.status]) && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {b.status === "Requested" && (
                    <>
                      <button className="btn btn-primary" disabled={busyId === b._id} onClick={() => changeStatus(b, "Accepted")}>Accept request</button>
                      <button className="btn btn-outline !text-red-600" onClick={() => setReject(b)}>Reject</button>
                    </>
                  )}
                  {NEXT[b.status] && <button className="btn btn-primary" disabled={busyId === b._id} onClick={() => changeStatus(b, NEXT[b.status])}>{NEXT_LABEL[b.status]}</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal open={!!reject} danger title="Reject this request?" confirmText="Reject request" loading={!!busyId}
        message={`${reject?.trackingNumber} will be cancelled and the customer will see it as cancelled.`}
        onCancel={() => setReject(null)} onConfirm={() => changeStatus(reject, "Cancelled")} />
    </>
  );
}
