import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const MOCK_USER = {
  id: 'U001',
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  phone: '+1 (415) 555-0192',
  avatar: 'https://picsum.photos/seed/user-avatar/200/200',
  isPrime: true,
  joinDate: 'March 2019',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    await new Promise(r => setTimeout(r, 1500));
    if (email && password.length >= 6) {
      setUser({ ...MOCK_USER, email });
      setIsLoading(false);
      return { success: true };
    }
    setError('Invalid email or password. Please try again.');
    setIsLoading(false);
    return { success: false, error: 'Invalid credentials' };
  };

  const signup = async (name, email, password) => {
    setIsLoading(true);
    setError(null);
    await new Promise(r => setTimeout(r, 2000));
    if (name && email && password.length >= 8) {
      setUser({ ...MOCK_USER, name, email });
      setIsLoading(false);
      return { success: true };
    }
    setError('Please fill in all fields correctly.');
    setIsLoading(false);
    return { success: false };
  };

  const logout = () => setUser(null);

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, signup, logout, updateUser, setError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
