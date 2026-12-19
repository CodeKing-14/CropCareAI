import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, STORAGE_KEYS } from '../constants/config';
import type {
  ChatDetails,
  ExpertMessageItem,
  ImageAssetInput,
  PredictionReportItem,
  PredictionResult,
  RequestOtpResponse,
  SupportedLanguage,
  TranscribeAudioResponse,
  UserRole,
} from '../types/models';

const CUSTOM_URL_KEY = STORAGE_KEYS.BACKEND_URL;

export function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ detail?: string }>(err)) {
    return err.response?.data?.detail || err.message || fallback;
  }
  if (err instanceof Error) {
    return err.message || fallback;
  }
  return fallback;
}

function detectDefaultBackendUrl(): string {
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }

  const expoManifest = Constants.manifest2 as
    | { extra?: { expoGo?: { debuggerHost?: string } } }
    | null;
  const legacyManifest = Constants.manifest as { debuggerHost?: string } | null;

  // Automatically extract the developer machine's LAN IP when running in Expo Go
  const hostUri =
    Constants.expoConfig?.hostUri ||
    expoManifest?.extra?.expoGo?.debuggerHost ||
    legacyManifest?.debuggerHost;

  if (hostUri && typeof hostUri === 'string') {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:${API_CONFIG.DEFAULT_PORT}`;
    }
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_CONFIG.DEFAULT_PORT}`;
  }
  return `http://127.0.0.1:${API_CONFIG.DEFAULT_PORT}`;
}

let cachedBackendUrl: string = detectDefaultBackendUrl();

export async function hydrateBackendUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(CUSTOM_URL_KEY);
    if (saved && saved.trim()) {
      cachedBackendUrl = saved.trim().replace(/\/+$/, '');
    }
  } catch (err) {
    console.warn('Could not read saved backend URL:', err);
  }
  return cachedBackendUrl;
}

export async function setCustomBackendUrl(url: string): Promise<string> {
  const cleaned = (url || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    await AsyncStorage.removeItem(CUSTOM_URL_KEY);
    cachedBackendUrl = detectDefaultBackendUrl();
  } else {
    await AsyncStorage.setItem(CUSTOM_URL_KEY, cleaned);
    cachedBackendUrl = cleaned;
  }
  return cachedBackendUrl;
}

export function getBackendUrl(): string {
  return cachedBackendUrl;
}

export const apiClient = axios.create({
  timeout: API_CONFIG.REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  config.baseURL = getBackendUrl();
  return config;
});

async function postFormData<T>(path: string, formData: FormData): Promise<T> {
  const response = await axios.post<T>(`${getBackendUrl()}${path}`, formData, {
    timeout: API_CONFIG.UPLOAD_TIMEOUT_MS,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    transformRequest: (data) => data,
  });
  return response.data;
}

function guessMimeType(filename: string | undefined, fallback: string): string {
  const ext = (filename || '').split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    m4a: 'audio/mp4',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    webm: 'audio/webm',
    ogg: 'audio/ogg',
    aac: 'audio/aac',
    flac: 'audio/flac',
  };
  return (ext && map[ext]) || fallback;
}

interface FormFilePart {
  uri: string;
  name: string;
  type: string;
}

function appendFile(formData: FormData, field: string, file: FormFilePart): void {
  // React Native FormData expects a { uri, name, type } object cast cleanly
  formData.append(field, file as unknown as Blob);
}

export async function requestOtp(
  mobileNumber: string,
  role: UserRole,
  preferredLanguage: SupportedLanguage,
  specialty: string | null = null
): Promise<RequestOtpResponse> {
  const payload: {
    mobile_number: string;
    role: UserRole;
    preferred_language: SupportedLanguage;
    specialty?: string;
  } = {
    mobile_number: mobileNumber,
    role,
    preferred_language: preferredLanguage,
  };
  if (specialty) {
    payload.specialty = specialty;
  }
  const response = await apiClient.post<RequestOtpResponse>('/auth/request-otp', payload);
  return response.data;
}

export async function verifyOtp(
  mobileNumber: string,
  role: UserRole,
  otpCode: string
): Promise<unknown> {
  const response = await apiClient.post('/auth/verify-otp', {
    mobile_number: mobileNumber,
    role,
    otp_code: otpCode,
  });
  return response.data;
}

export async function predictImage(fileAsset: ImageAssetInput): Promise<PredictionResult> {
  const name = fileAsset.fileName || fileAsset.name || `crop-${Date.now()}.jpg`;
  const type = fileAsset.mimeType || guessMimeType(name, 'image/jpeg');
  const data = new FormData();
  appendFile(data, 'image', {
    uri: fileAsset.uri,
    name,
    type,
  });
  return postFormData<PredictionResult>('/predict', data);
}

export async function transcribeAudio(
  audioUri: string,
  language?: SupportedLanguage,
  filename = 'voice-report.m4a'
): Promise<TranscribeAudioResponse> {
  const type = guessMimeType(filename, 'audio/mp4');
  const data = new FormData();
  appendFile(data, 'audio', {
    uri: audioUri,
    name: filename,
    type,
  });
  if (language) {
    data.append('language', language);
  }
  return postFormData<TranscribeAudioResponse>('/speech/speech-to-text', data);
}

export async function sendChatMessage(payload: {
  message: string;
  disease?: string;
  confidence?: number;
  language: SupportedLanguage;
}): Promise<ChatDetails> {
  const response = await apiClient.post<ChatDetails>('/chat', payload);
  return response.data;
}

export async function getPredictionHistory(): Promise<PredictionReportItem[]> {
  const response = await apiClient.get<PredictionReportItem[]>('/history');
  return response.data;
}

export async function getExpertMessages(): Promise<ExpertMessageItem[]> {
  const response = await apiClient.get<ExpertMessageItem[]>('/expert-chat/messages');
  return response.data;
}

export async function sendExpertMessage(payload: {
  sender_role: UserRole;
  sender_mobile: string;
  recipient_mobile?: string | null;
  content: string;
}): Promise<ExpertMessageItem> {
  const response = await apiClient.post<ExpertMessageItem>('/expert-chat/messages', payload);
  return response.data;
}

export async function sendExpertImage(
  senderRole: UserRole,
  senderMobile: string,
  fileAsset: ImageAssetInput,
  recipientMobile: string | null = null
): Promise<ExpertMessageItem> {
  const name = fileAsset.fileName || fileAsset.name || `expert-${Date.now()}.jpg`;
  const type = fileAsset.mimeType || guessMimeType(name, 'image/jpeg');
  const data = new FormData();
  data.append('sender_role', senderRole);
  data.append('sender_mobile', senderMobile);
  if (recipientMobile) {
    data.append('recipient_mobile', recipientMobile);
  }
  appendFile(data, 'image', {
    uri: fileAsset.uri,
    name,
    type,
  });
  return postFormData<ExpertMessageItem>('/expert-chat/messages/image', data);
}

export async function sendExpertVoice(
  senderRole: UserRole,
  senderMobile: string,
  audioUri: string,
  transcription: string,
  recipientMobile: string | null = null,
  filename = 'voice-message.m4a'
): Promise<ExpertMessageItem> {
  const type = guessMimeType(filename, 'audio/mp4');
  const data = new FormData();
  data.append('sender_role', senderRole);
  data.append('sender_mobile', senderMobile);
  if (recipientMobile) {
    data.append('recipient_mobile', recipientMobile);
  }
  appendFile(data, 'audio', {
    uri: audioUri,
    name: filename,
    type,
  });
  if (transcription) {
    data.append('transcription', transcription);
  }
  return postFormData<ExpertMessageItem>('/expert-chat/messages/voice', data);
}

export async function autoSendExpertResult(
  farmerMobile: string,
  expertMobile: string,
  disease: string,
  confidence: number
): Promise<ExpertMessageItem> {
  const response = await apiClient.post<ExpertMessageItem>('/expert-chat/auto-send', {
    farmer_mobile: farmerMobile,
    expert_mobile: expertMobile,
    disease,
    confidence,
  });
  return response.data;
}
