import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('rc_token');
    const email = localStorage.getItem('rc_email');
    if (token && email) {
      // Verify token is still valid
      api.get('/auth/me')
        .then((res) => {
          setUser({ email: res.data.email, token });
        })
        .catch(() => {
          localStorage.removeItem('rc_token');
          localStorage.removeItem('rc_email');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  function login(token, email) {
    localStorage.setItem('rc_token', token);
    localStorage.setItem('rc_email', email);
    setUser({ email, token });
  }

  function logout() {
    localStorage.removeItem('rc_token');
    localStorage.removeItem('rc_email');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
