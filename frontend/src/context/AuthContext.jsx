import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const stored = () => {
  try { return JSON.parse(localStorage.getItem('medislot-auth') || 'null'); }
  catch (_) { return null; }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(stored);
  const login = (user, token) => {
    const next = { user, token, role: user.role };
    localStorage.setItem('medislot-auth', JSON.stringify(next)); setAuth(next);
  };
  const logout = () => { localStorage.removeItem('medislot-auth'); setAuth(null); };
  const value = useMemo(() => ({ user: auth?.user || null, token: auth?.token || null, role: auth?.role || null, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
