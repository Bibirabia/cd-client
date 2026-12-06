import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowDownLeft, ArrowUpRight, Plus } from "lucide-react";
import api, { errMsg, formatDateTime, money } from "../../api";
import { EmptyState, PageHeader, PageLoader, Spinner } from "../../components/ui";

export default function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get("/wallet").then((r) => setWallet(r.data.data)).catch((e) => toast.error(errMsg(e)));
  }, []);
  useEffect(load, [load]);

  const topUp = async (value) => {
    setBusy(true);
    try {
      const { data } = await api.post("/wallet/topup", { amount: Number(value) });
      toast.success(data.message);
      setAmount("");
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  if (!wallet) return <PageLoader label="Loading wallet..." />;

  return (
    <>
      <PageHeader title="Wallet" subtitle="A simulated wallet. No real money is used." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-brand-800 p-6 text-white">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/40 blur-2xl" />
            <p className="relative text-sm text-brand-200">Available balance</p>
            <p className="relative mt-1 font-display text-4xl font-extrabold">{money(wallet.balance)}</p>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold">Add money</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <button key={v} className="btn btn-outline !px-3 !py-1.5" disabled={busy} onClick={() => topUp(v)}><Plus className="h-3.5 w-3.5" />{v.toLocaleString("en-PK")}</button>
              ))}
            </div>
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); topUp(amount); }}>
              <input type="number" min="100" max="20000" step="1" className="input" placeholder="Other amount (100 to 20,000)" aria-label="Top-up amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button className="btn btn-primary" disabled={busy || !amount}>{busy ? <Spinner className="h-4 w-4" /> : "Add"}</button>
            </form>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold">Transaction history</h2>
          {wallet.transactions.length === 0 ? <div className="mt-4"><EmptyState title="No transactions yet" text="Top-ups, payments and refunds appear here." /></div> : (
            <ul className="mt-2 divide-y divide-slate-100">
              {wallet.transactions.map((t) => (
                <li key={t._id} className="flex items-center gap-3 py-3.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${t.type === "credit" ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-600"}`}>
                    {t.type === "credit" ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-brand-950">{t.description}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(t.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-display font-bold ${t.type === "credit" ? "text-brand-700" : "text-red-600"}`}>{t.type === "credit" ? "+" : "-"}{money(t.amount)}</p>
                    <p className="text-xs text-slate-400">Balance {money(t.balanceAfter)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
