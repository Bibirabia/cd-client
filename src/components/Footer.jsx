import { Link } from "react-router-dom";
import { Logo } from "./ui";

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm text-brand-200/80">One app for everyday services. Verified home and health professionals, booked in a minute.</p>
        </div>
        <div className="text-sm">
          <p className="font-display text-base font-bold text-white">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link to="/providers" className="hover:text-white">Find providers</Link></li>
            <li><Link to="/register" className="hover:text-white">Create an account</Link></li>
            <li><Link to="/login" className="hover:text-white">Log in</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-display text-base font-bold text-white">Are you a professional?</p>
          <p className="mt-3 text-brand-200/80">Join Sahulat as a provider, get verified and receive bookings from customers in your area.</p>
          <Link to="/register?role=provider" className="btn mt-4 bg-white !text-brand-900 hover:bg-brand-50">Become a provider</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-200/70">
        &copy; {new Date().getFullYear()} Sahulat. Built for Saylani IT FemHack 2026. Payments are simulated.
      </div>
    </footer>
  );
}
