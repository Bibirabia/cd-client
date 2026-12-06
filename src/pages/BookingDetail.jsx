import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, MapPin, Calendar, User, Phone, FileText, Wallet, X, ArrowLeft } from "lucide-react";
import api, { errMsg, formatDate, formatDateTime, formatTime, money } from "../api";
import { useAuth } from "../context/AuthContext";
import { ConfirmModal, PageLoader, Spinner, StatusBadge, EmptyState } from "../components/ui";

const STEPS = ["Requested", "Accepted", "On the Way", "In Progress", "Completed"];
const NEXT = { Accepted: "On the Way", "On the Way": "In Progress", "In Progress": "Completed" };
const NEXT_LABEL = { Accepted: "I'm on the way", "On the Way": "Start work", "In Progress": "Mark completed" };

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  // One idempotency key per booking page: retrying or double-clicking Pay can never charge twice.
  const payKey = useRef(crypto.randomUUID());

  const load = useCallback(() => {
    api.get(`/bookings/${id}`).then((r) => setData(r.data.data)).catch((e) => setError(errMsg(e)));
  }, [id]);
  useEffect(load, [load]);

  const back = { customer: "/customer", provider: "/provider", admin: "/admin/bookings" }[user.role];

  if (error) return <EmptyState title="Cannot open this booking" text={error} action={<Link to={back} className="btn btn-primary">Go back</Link>} />;
  if (!data) return <PageLoader label="Loading booking..." />;

  const { booking: b, payment } = data;
  const isCustomer = user.role === "customer";
  const isProvider = user.role === "provider";
  const cancelled = b.status === "Cancelled";
  const stepIndex = STEPS.indexOf(b.status);
  const canCancel = (isCustomer && ["Requested", "Accepted"].includes(b.status)) || (user.role === "admin" && !cancelled && b.status !== "Completed");

  const changeStatus = async (status) => {
    setBusy(status);
    try {
      await api.patch(`/bookings/${b._id}/status`, { status });
      toast.success(`Booking marked as ${status}`);
      setConfirmCancel(false);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy("");
    }
  };

  const pay = async () => {
    setBusy("pay");
    try {
      const { data: res } = await api.post("/payments", { bookingId: b._id, idempotencyKey: payKey.current });
      toast.success(res.message);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy("");
    }
  };

  const rows = [
    { icon: Calendar, label: "Date and time", value: `${formatDate(b.date)}, ${formatTime(b.time)}` },
    { icon: MapPin, label: "Address", value: `${b.address}, ${b.area}` },
    { icon: User, label: isProvider ? "Customer" : "Provider", value: isProvider ? b.customer?.name : b.provider?.user?.name },
    { icon: Phone, label: "Contact", value: isProvider ? b.customer?.phone : b.provider?.phone },
  ];

  return (
    <>
      <Link to={back} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Back to bookings</Link>

      <div className="card mb-6 flex flex-wrap items-start justify-between gap-4 p-6">
        <div>
          <p className="text-sm font-medium text-slate-500">Tracking number</p>
          <h1 className="text-3xl font-extrabold">{b.trackingNumber}</h1>
          <p className="mt-1 text-slate-600">{b.category}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2"><StatusBadge status={b.status} /><StatusBadge status={b.paymentStatus} /></div>
          <p className="font-display text-2xl font-extrabold text-brand-950">{money(b.price)}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="card mb-6 p-6">
        {cancelled ? (
          <div className="flex items-center gap-3 text-red-700"><span className="grid h-9 w-9 place-items-center rounded-full bg-red-50"><X className="h-5 w-5" /></span><p className="font-bold">This booking was cancelled.{b.paymentStatus === "Refunded" && " The payment was refunded to the wallet."}</p></div>
        ) : (
          <ol className="grid grid-cols-5 gap-1">
            {STEPS.map((s, i) => (
              <li key={s} className="flex flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <span className={`h-1 flex-1 ${i === 0 ? "opacity-0" : i <= stepIndex ? "bg-brand-500" : "bg-slate-200"}`} />
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${i <= stepIndex ? "bg-brand-600" : "bg-slate-200"} ${i === stepIndex ? "ring-4 ring-brand-100" : ""}`}>{i <= stepIndex && <Check className="h-4 w-4" />}</span>
                  <span className={`h-1 flex-1 ${i === STEPS.length - 1 ? "opacity-0" : i < stepIndex ? "bg-brand-500" : "bg-slate-200"}`} />
                </div>
                <p className={`mt-2 text-[11px] leading-tight sm:text-xs ${i <= stepIndex ? "font-bold text-brand-950" : "text-slate-400"}`}>{s}</p>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold">Booking details</h2>
            <dl className="mt-4 space-y-4">
              {rows.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><Icon className="h-4 w-4" /></span>
                  <div><dt className="text-xs font-medium text-slate-500">{label}</dt><dd className="font-semibold text-brand-950">{value || "Not provided"}</dd></div>
                </div>
              ))}
              {b.notes && <div className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><FileText className="h-4 w-4" /></span><div><dt className="text-xs font-medium text-slate-500">Notes</dt><dd className="font-semibold text-brand-950">{b.notes}</dd></div></div>}
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold">Status history</h2>
            <ol className="mt-4 space-y-4">
              {[...b.statusHistory].reverse().map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${h.status === "Cancelled" ? "bg-red-500" : "bg-brand-500"}`} />
                  <div>
                    <p className="text-sm font-bold text-brand-950">{h.status} <span className="font-medium text-slate-400">by {h.role}</span></p>
                    <p className="text-xs text-slate-500">{formatDateTime(h.at)}{h.note && `. ${h.note}`}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-slate-400">History is saved by the server and cannot be edited or deleted.</p>
          </div>
        </div>

        <div className="space-y-6">
          {(isCustomer || user.role === "admin") && (
            <div className="card p-6">
              <h2 className="text-lg font-bold">Payment</h2>
              {payment && payment.status !== "refunded" ? (
                <>
                  <p className="mt-2 text-sm text-slate-600">Paid {money(payment.amount)} from wallet on {formatDateTime(payment.createdAt)}.</p>
                  <Link to={`/receipt/${payment._id}`} className="btn btn-outline mt-4 w-full"><FileText className="h-4 w-4" /> View receipt {payment.receiptNumber}</Link>
                </>
              ) : payment ? (
                <>
                  <p className="mt-2 text-sm text-slate-600">{money(payment.amount)} was refunded to the wallet.</p>
                  <Link to={`/receipt/${payment._id}`} className="btn btn-outline mt-4 w-full"><FileText className="h-4 w-4" /> View receipt</Link>
                </>
              ) : isCustomer && !cancelled ? (
                <>
                  <p className="mt-2 text-sm text-slate-600">Pay {money(b.price)} from your Sahulat wallet. This is a simulated payment.</p>
                  <button className="btn btn-primary mt-4 w-full !py-3" onClick={pay} disabled={busy === "pay"}>
                    {busy === "pay" ? <Spinner className="h-4 w-4" /> : <Wallet className="h-4 w-4" />} Pay {money(b.price)}
                  </button>
                </>
              ) : <p className="mt-2 text-sm text-slate-500">No payment was made for this booking.</p>}
            </div>
          )}

          {isProvider && (b.status === "Requested" || NEXT[b.status]) && (
            <div className="card p-6">
              <h2 className="text-lg font-bold">Update this booking</h2>
              <div className="mt-4 flex flex-col gap-2">
                {b.status === "Requested" && <button className="btn btn-primary" disabled={!!busy} onClick={() => changeStatus("Accepted")}>Accept request</button>}
                {NEXT[b.status] && <button className="btn btn-primary" disabled={!!busy} onClick={() => changeStatus(NEXT[b.status])}>{busy === NEXT[b.status] && <Spinner className="h-4 w-4" />}{NEXT_LABEL[b.status]}</button>}
                {["Requested", "Accepted"].includes(b.status) && <button className="btn btn-outline !text-red-600" disabled={!!busy} onClick={() => setConfirmCancel(true)}>Reject or cancel</button>}
              </div>
            </div>
          )}

          {canCancel && !isProvider && (
            <div className="card p-6">
              <h2 className="text-lg font-bold">Need to cancel?</h2>
              <p className="mt-1 text-sm text-slate-500">{b.paymentStatus === "Paid" ? "Your payment will be refunded to your wallet." : "You can cancel before the provider is on the way."}</p>
              <button className="btn btn-outline mt-4 w-full !text-red-600" onClick={() => setConfirmCancel(true)}>Cancel booking</button>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal open={confirmCancel} danger title="Cancel this booking?" confirmText="Yes, cancel booking" loading={busy === "Cancelled"}
        message={`${b.trackingNumber} will be marked as cancelled.${b.paymentStatus === "Paid" ? " The amount will be refunded to the customer's wallet." : ""}`}
        onCancel={() => setConfirmCancel(false)} onConfirm={() => changeStatus("Cancelled")} />
    </>
  );
}
