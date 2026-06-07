"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  authToken: string | null;
  user: any | null; // Consider defining a more specific user type
  isLoading: boolean;
  login: (token: string, userData?: any) => void;
  updateUser: (patch: Record<string, any>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('authUser');
      if (storedToken) {
        setAuthToken(storedToken);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          const nextUser = { ...parsedUser, coin: Math.max(Number(parsedUser?.coin) || 0, 100) };
          localStorage.setItem('authUser', JSON.stringify(nextUser));
          setUser(nextUser);
        }
      }
    } catch (error) {
      console.error("Error loading auth state from localStorage:", error);
      // Clear potentially corrupted items
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((token: string, userData?: any) => {
    try {
      localStorage.setItem('authToken', token);
      setAuthToken(token);
      if (userData) {
        const nextUser = { ...userData, coin: Math.max(Number(userData?.coin) || 0, 100) };
        localStorage.setItem('authUser', JSON.stringify(nextUser));
        setUser(nextUser);
      }
    } catch (error) {
      console.error("Error saving auth state to localStorage:", error);
    }
  }, []);

  const updateUser = useCallback((patch: Record<string, any>) => {
    setUser((prevUser: any) => {
      const nextUser = { ...(prevUser || {}), ...patch };
      try {
        localStorage.setItem('authUser', JSON.stringify(nextUser));
      } catch (error) {
        console.error("Error updating auth user in localStorage:", error);
      }
      return nextUser;
    });
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      setAuthToken(null);
      setUser(null);
      router.push('/'); // Or your designated login page
    } catch (error) {
      console.error("Error removing auth state from localStorage:", error);
    }
  }, [router]);

  return (
    <AuthContext.Provider value={{ authToken, user, isLoading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 
