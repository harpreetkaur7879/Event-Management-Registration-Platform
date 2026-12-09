import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('orgToken');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setOrganization(res.data.organization))
      .catch(() => localStorage.removeItem('orgToken'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('orgToken', res.data.token);
    setOrganization(res.data.organization);
    return res.data.organization;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('orgToken', res.data.token);
    setOrganization(res.data.organization);
    return res.data.organization;
  };

  const logout = () => {
    localStorage.removeItem('orgToken');
    setOrganization(null);
  };

  return (
    <AuthContext.Provider value={{ organization, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
