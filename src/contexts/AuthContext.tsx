import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { authApi } from '../api/auth.api';
import { extractApiError, setUnauthorizedHandler, tokenStore } from '../api/axios';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    try {
      const resp = await authApi.getMe();
      if (resp.data.user.role !== 'admin') {
        clearSession();
        return;
      }
      setUser(resp.data.user);
    } catch {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    (async () => {
      if (tokenStore.getAccess() || tokenStore.getRefresh()) {
        await refreshProfile();
      }
      setIsLoading(false);
    })();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    try {
      const resp = await authApi.login(email.trim().toLowerCase(), password);
      const { user: loggedUser, access_token, refresh_token } = resp.data;
      if (loggedUser.role !== 'admin') {
        throw new Error('Access denied. Only Administrator accounts can sign in to the Admin Portal.');
      }
      tokenStore.save(access_token, refresh_token);
      setUser(loggedUser);
      return loggedUser;
    } catch (err) {
      throw new Error(extractApiError(err, 'Invalid credentials or access denied.'));
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless of network errors
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
