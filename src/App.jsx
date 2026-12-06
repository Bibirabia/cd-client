import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth, homeFor } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Providers from "./pages/Providers";
import ProviderDetail from "./pages/ProviderDetail";
import MyBookings from "./pages/MyBookings";
import BookingDetail from "./pages/BookingDetail";
import Receipt from "./pages/Receipt";
import WalletPage from "./pages/customer/Wallet";
import ProviderProfile from "./pages/provider/ProviderProfile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminBookings from "./pages/admin/AdminBookings";

const PublicLayout = () => (
  <>
    <Navbar />
    <main className="min-h-[70vh]"><Outlet /></main>
    <Footer />
  </>
);

// Logged-in people do not need the login or register pages.
const GuestOnly = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to={homeFor(user.role)} replace /> : children;
};

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/providers" element={<Providers />} />
        <Route path="/providers/:id" element={<ProviderDetail />} />
      </Route>

      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

      {/* Any logged-in user */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/receipt/:id" element={<Receipt />} />

          <Route element={<ProtectedRoute roles={["customer"]} />}>
            <Route path="/customer" element={<MyBookings />} />
            <Route path="/customer/wallet" element={<WalletPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={["provider"]} />}>
            <Route path="/provider" element={<MyBookings />} />
            <Route path="/provider/profile" element={<ProviderProfile />} />
          </Route>

          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/providers" element={<AdminProviders />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
