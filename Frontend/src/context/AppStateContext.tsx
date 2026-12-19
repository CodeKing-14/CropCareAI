import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  getAuthenticatedState,
  hydrateAppState,
  logout,
  setAuthenticated,
  setLanguage,
  setMobile,
  setRole,
  type AppMemoryState,
} from '../utils/appState';
import type { SupportedLanguage, UserRole } from '../types/models';

export interface AppStateContextValue extends AppMemoryState {
  setLanguage: (language: SupportedLanguage) => Promise<void>;
  setRole: (role: UserRole) => Promise<void>;
  setMobile: (mobile: string) => Promise<void>;
  setAuthenticated: (value: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppMemoryState>(() => getAuthenticatedState());

  useEffect(() => {
    hydrateAppState().then((loaded) => setState(loaded));
  }, []);

  const updateLanguage = useCallback(async (language: SupportedLanguage) => {
    await setLanguage(language);
    setState((prev) => ({ ...prev, language }));
  }, []);

  const updateRole = useCallback(async (role: UserRole) => {
    await setRole(role);
    setState((prev) => ({ ...prev, role }));
  }, []);

  const updateMobile = useCallback(async (mobile: string) => {
    await setMobile(mobile);
    setState((prev) => ({ ...prev, mobile }));
  }, []);

  const updateAuthenticated = useCallback(async (value: boolean) => {
    await setAuthenticated(value);
    setState((prev) => ({ ...prev, authenticated: Boolean(value) }));
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setState((prev) => ({
      ...prev,
      authenticated: false,
      role: '',
      mobile: '',
    }));
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        ...state,
        setLanguage: updateLanguage,
        setRole: updateRole,
        setMobile: updateMobile,
        setAuthenticated: updateAuthenticated,
        logout: signOut,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
