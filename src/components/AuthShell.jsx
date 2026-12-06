import { Logo } from "./ui";
import { ShieldCheck, Wallet, MapPinned } from "lucide-react";

export default function AuthShell({ title, subtitle, children }) {
  const points = [
    { icon: ShieldCheck, text: "Every provider is checked by our team before they appear" },
    { icon: Wallet, text: "Pay from your Sahulat wallet and get a receipt instantly" },
    { icon: MapPinned, text: "Follow your booking from request to completion" },
  ];
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" />
        <Logo light />
        <div className="relative">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight !text-white">Reliable help for your home and health.</h2>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-brand-100">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10"><Icon className="h-4 w-4" /></span>
                <span className="max-w-sm text-sm leading-6">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-brand-300">Saylani IT FemHack 2026</p>
      </div>
      <div className="flex items-center justify-center bg-white px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
