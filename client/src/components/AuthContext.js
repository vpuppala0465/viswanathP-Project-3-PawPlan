import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

function readToken() {
  try {
    return localStorage.getItem(api.TOKEN_KEY);
  } catch (err) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(readToken()));

  useEffect(() => {
    if (!readToken()) {
      return;
    }
    api
      .getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(api.TOKEN_KEY))
      .finally(() => setChecking(false));
  }, []);

  const startSession = ({ token, user: loggedIn }) => {
    localStorage.setItem(api.TOKEN_KEY, token);
    setUser(loggedIn);
    return loggedIn;
  };

  const value = {
    user,
    checking,
    login: (email, password) => api.login(email, password).then(startSession),
    signup: (details) => api.register(details).then(startSession),
    logout: () => {
      localStorage.removeItem(api.TOKEN_KEY);
      setUser(null);
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
