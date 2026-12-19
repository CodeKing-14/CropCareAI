export const STORAGE_KEYS = {
  LANGUAGE: 'cropcare_language',
  ROLE: 'cropcare_role',
  AUTHENTICATED: 'cropcare_authenticated',
  MOBILE: 'cropcare_mobile',
  BACKEND_URL: 'cropcare_backend_url',
  OFFLINE_QUEUE: 'cropcare_offline_queue',
} as const;

export const API_CONFIG = {
  DEFAULT_PORT: 8000,
  REQUEST_TIMEOUT_MS: 30000,
  UPLOAD_TIMEOUT_MS: 60000,
  POLL_INTERVAL_MS: 15000,
} as const;

export const CROP_SPECIALTIES = ['Tomato', 'Potato', 'Apple', 'Wheat', 'Corn'] as const;
