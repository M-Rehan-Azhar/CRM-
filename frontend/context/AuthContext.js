"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("crm_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await api.get("/auth/me");
        setUser(data.user);
      } catch (error) {
        localStorage.removeItem("crm_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const register = async (formData) => {
    const data = await api.post("/auth/register", formData);
    localStorage.setItem("crm_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (formData) => {
    const data = await api.post("/auth/login", formData);
    localStorage.setItem("crm_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("crm_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
