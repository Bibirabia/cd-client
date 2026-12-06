import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer, CheckCircle2 } from "lucide-react";
import api, { errMsg, formatDate, formatDateTime, formatTime, money } from "../api";
import { useAuth } from "../context/AuthContext";
import { EmptyState, PageLoader } from "../components/ui";

export default function Receipt() {
  const { id } = useParams();
  const { user } = useAuth();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/payments/${id}/receipt`).then((r) => setPayment(r.data.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <EmptyState title="Receipt not available" text={error} />;
  if (!payment) return <PageLoader label="Loading receipt..." />;

  const b = payment.booking;
  const lines = [
    ["Receipt number", payment.receiptNumber],
    ["Booking", b.trackingNumber],
    ["Service", `${b.category} with ${b.provider?.user?.name}`],
    ["Scheduled", `${formatDate(b.date)}, ${formatTime(b.time)}`],
    ["Address", `${b.address}, ${b.area}`],
    ["Customer", `${payment.customer.name} (${payment.customer.email})`],
    ["Payment method", "Sahulat wallet (simulated)"],
    ["Paid on", formatDateTime(payment.createdAt)],
  ];

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link to={`/bookings/${b._id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-700"><ArrowLeft className="h-4 w-4" /> Back to booking</Link>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print or save PDF</button>
      </div>

      <div className="card overflow-hidden">
        <div className="bg-brand-800 p-6 text-white">
          <p className="font-display text-2xl font-extrabold">Sahulat</p>
          <p className="text-sm text-brand-200">Payment receipt</p>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className={`h-8 w-8 ${payment.status === "success" ? "text-brand-600" : "text-sky-600"}`} />
            <div>
              <p className="font-display text-3xl font-extrabold text-brand-950">{money(payment.amount)}</p>
              <p className="text-sm font-semibold text-slate-500">{payment.status === "success" ? "Payment successful" : "Refunded to wallet"}</p>
            </div>
          </div>
          <dl className="mt-6 divide-y divide-slate-100 text-sm">
            {lines.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-brand-950">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-slate-400">This is a simulated payment. No real money was moved.{user.role === "admin" && " Viewed as admin."}</p>
        </div>
      </div>
    </div>
  );
}
