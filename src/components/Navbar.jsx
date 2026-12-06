import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth, homeFor } from "../context/AuthContext";
import { Logo } from "./ui";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { label: "Find providers", to: "/providers" },
    { label: "Categories", href: "/#categories" },
    { label: "How it works", href: "/#how" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) =>
            l.to ? (
              <Link key={l.label} to={l.to} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-brand-50 hover:text-brand-700">{l.label}</Link>
            ) : (
              <a key={l.label} href={l.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-brand-50 hover:text-brand-700">{l.label}</a>
            )
          )}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to={homeFor(user.role)} className="btn btn-primary">Open dashboard</Link>
              <button className="btn btn-outline" onClick={() => { logout(); navigate("/"); }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-primary">Create account</Link>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 text-slate-700 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) =>
            l.to ? (
              <Link key={l.label} to={l.to} className="block rounded-lg px-3 py-2.5 font-semibold text-slate-700 hover:bg-brand-50">{l.label}</Link>
            ) : (
              <a key={l.label} href={l.href} className="block rounded-lg px-3 py-2.5 font-semibold text-slate-700 hover:bg-brand-50">{l.label}</a>
            )
          )}
          <div className="mt-3 flex gap-2">
            {user ? (
              <>
                <Link to={homeFor(user.role)} className="btn btn-primary flex-1">Dashboard</Link>
                <button className="btn btn-outline flex-1" onClick={() => { logout(); navigate("/"); }}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline flex-1">Log in</Link>
                <Link to="/register" className="btn btn-primary flex-1">Create account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
