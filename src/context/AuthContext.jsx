import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const homeFor = (role) => ({ customer: "/customer", provider: "/provider", admin: "/admin" }[role] || "/");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("sahulat_token"));

  // Restore the session when the page loads.
  useEffect(() => {
    if (!localStorage.getItem("sahulat_token")) return;
    api
      .get("/auth/me")
      .then((r) => setUser(r.data.data.user))
      .catch(() => localStorage.removeItem("sahulat_token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user }) => {
    localStorage.setItem("sahulat_token", token);
    setUser(user);
    return user;
  };

  const login = async (email, password) => saveSession((await api.post("/auth/login", { email, password })).data.data);
  const register = async (form) => saveSession((await api.post("/auth/register", form)).data.data);
  const logout = () => {
    localStorage.removeItem("sahulat_token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
