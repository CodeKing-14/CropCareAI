import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/config';
import type { SupportedLanguage, UserRole } from '../types/models';

export interface AppMemoryState {
  language: SupportedLanguage;
  role: UserRole;
  authenticated: boolean;
  mobile: string;
  hydrated: boolean;
}

const memoryState: AppMemoryState = {
  language: 'English',
  role: '',
  authenticated: false,
  mobile: '',
  hydrated: false,
};

export function getAuthenticatedState(): AppMemoryState {
  return { ...memoryState };
}

export async function hydrateAppState(): Promise<AppMemoryState> {
  try {
    const entries = await AsyncStorage.multiGet([
      STORAGE_KEYS.LANGUAGE,
      STORAGE_KEYS.ROLE,
      STORAGE_KEYS.AUTHENTICATED,
      STORAGE_KEYS.MOBILE,
    ]);
    const map = Object.fromEntries(entries);
    memoryState.language = (map[STORAGE_KEYS.LANGUAGE] as SupportedLanguage) || 'English';
    memoryState.role = (map[STORAGE_KEYS.ROLE] as UserRole) || '';
    memoryState.authenticated = map[STORAGE_KEYS.AUTHENTICATED] === 'true';
    memoryState.mobile = map[STORAGE_KEYS.MOBILE] || '';
  } catch (err) {
    console.warn('Failed to hydrate app state:', err);
  } finally {
    memoryState.hydrated = true;
  }
  return { ...memoryState };
}

export async function setLanguage(language: SupportedLanguage): Promise<void> {
  memoryState.language = language;
  await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
}

export function getLanguage(): SupportedLanguage {
  return memoryState.language || 'English';
}

export async function setRole(role: UserRole): Promise<void> {
  memoryState.role = role;
  await AsyncStorage.setItem(STORAGE_KEYS.ROLE, role);
}

export function getRole(): UserRole {
  return memoryState.role || '';
}

export async function setMobile(mobile: string): Promise<void> {
  memoryState.mobile = mobile;
  await AsyncStorage.setItem(STORAGE_KEYS.MOBILE, mobile);
}

export function getMobile(): string {
  return memoryState.mobile || '';
}

export async function setAuthenticated(value: boolean): Promise<void> {
  memoryState.authenticated = Boolean(value);
  await AsyncStorage.setItem(STORAGE_KEYS.AUTHENTICATED, value ? 'true' : 'false');
}

export function isAuthenticated(): boolean {
  return memoryState.authenticated === true;
}

export async function logout(): Promise<void> {
  memoryState.authenticated = false;
  memoryState.role = '';
  memoryState.mobile = '';
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.AUTHENTICATED,
    STORAGE_KEYS.ROLE,
    STORAGE_KEYS.MOBILE,
  ]);
}
