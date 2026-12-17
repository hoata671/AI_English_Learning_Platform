import { createContext, useContext, useMemo, useState } from "react";

import { loginUser, registerUser } from "../services/authService";

const AUTH_STORAGE_KEY = "star_english_auth";

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const rawAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    return rawAuth ? JSON.parse(rawAuth) : null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const saveAuth = (authData) => {
    setAuth(authData);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
  };

  const login = async (payload) => {
    const data = await loginUser(payload);
    saveAuth(data);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    saveAuth(data);
    return data;
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      token: auth?.access_token || null,
      user: auth?.user || null,
      isAuthenticated: Boolean(auth?.access_token),
      login,
      register,
      logout
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

