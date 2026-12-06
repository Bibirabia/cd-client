import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Wallet, Search, UserCog, Users, ClipboardList, LogOut, Menu, X, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Logo } from "./ui";

const NAV = {
  customer: [
    { to: "/customer", label: "My bookings", icon: ClipboardList, end: true },
    { to: "/customer/wallet", label: "Wallet", icon: Wallet },
    { to: "/providers", label: "Find providers", icon: Search },
  ],
  provider: [
    { to: "/provider", label: "Assigned bookings", icon: ClipboardList, end: true },
    { to: "/provider/profile", label: "Profile and documents", icon: UserCog },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/providers", label: "Provider reviews", icon: ShieldCheck },
    { to: "/admin/bookings", label: "All bookings", icon: Users },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = NAV[user.role] || [];

  const sidebar = (
    <div className="flex h-full flex-col bg-brand-950 p-4 text-brand-100">
      <div className="px-2 py-3"><Logo light /></div>
      <p className="mt-6 px-3 text-xs font-semibold text-brand-300/70">{user.role === "admin" ? "Administration" : user.role === "provider" ? "Provider workspace" : "Your account"}</p>
      <nav className="mt-2 flex-1 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-white/15 text-white shadow-inner" : "text-brand-200 hover:bg-white/10 hover:text-white"}`}>
            <Icon className="h-5 w-5" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="rounded-xl bg-white/5 p-3">
        <p className="truncate text-sm font-bold text-white">{user.name}</p>
        <p className="truncate text-xs capitalize text-brand-300">{user.role}</p>
        <button onClick={() => { logout(); navigate("/"); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-sm font-semibold text-white hover:bg-white/20">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 print:hidden lg:block">{sidebar}</aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur print:hidden lg:hidden">
          <Logo />
          <button className="rounded-lg p-2" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
        </header>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-brand-950/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85%]">
              {sidebar}
              <button className="absolute right-3 top-4 rounded-lg p-1 text-white" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
