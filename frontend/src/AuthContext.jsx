import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken, setUnauthorizedHandler } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const clear = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clear);
    if (!getToken()) return;
    api
      .me()
      .then((d) => setUser(d.user))
      .catch(clear)
      .finally(() => setLoading(false));
  }, [clear]);

  const authenticate = async (fn, payload) => {
    const { token, user } = await fn(payload);
    setToken(token);
    setUser(user);
  };

  const value = {
    user,
    loading,
    setUser,
    login: (p) => authenticate(api.login, p),
    register: (p) => authenticate(api.register, p),
    logout: async () => {
      try {
        await api.logout();
      } catch {
        /* token may already be invalid; clear locally regardless */
      }
      clear();
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
