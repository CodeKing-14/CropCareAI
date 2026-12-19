export type UserRole = '' | 'farmer' | 'expert';

export type SupportedLanguage =
  | 'English'
  | 'Tamil'
  | 'Hindi'
  | 'Telugu'
  | 'Malayalam'
  | 'Marathi';

export type FarmerTabParamList = {
  Chat: undefined;
  ExpertChat: undefined;
  Report: undefined;
};

export type ExpertTabParamList = {
  ExpertChat: undefined;
  Report: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Language: undefined;
  Role: undefined;
  Login: undefined;
  FarmerTabs: undefined;
  ExpertTabs: undefined;
  Chat: undefined;
  ExpertChat: undefined;
  Report: undefined;
};

export interface ImageAssetInput {
  uri: string;
  fileName?: string | null;
  name?: string;
  mimeType?: string | null;
  base64?: string | null;
}

export interface PredictionResult {
  disease: string;
  confidence: number;
}

export interface ChatDetails {
  ai_response: string;
  medicine_recommendation?: string;
  treatment_steps?: string[];
  precautions?: string[];
  recovery_advice?: string;
}

export interface FarmerChatMessage {
  sender: 'farmer' | 'ai' | 'system';
  text: string;
  details?: ChatDetails;
}

export interface ExpertMessageItem {
  id: number | string;
  sender_role: 'farmer' | 'expert';
  sender_mobile: string;
  recipient_mobile?: string | null;
  message_type?: 'text' | 'image' | 'voice' | string;
  content: string;
  created_at?: string;
}

export interface PredictionReportItem {
  id: number | string;
  predicted_disease: string;
  image_name: string;
  confidence: number;
  created_at: string;
}

export interface AssignmentStatus {
  has_assignment?: boolean;
  status: 'assigned' | 'pending' | 'completed' | string;
  expert_mobile?: string | null;
  distance_km?: number | null;
  assignment_id?: number | string | null;
  message?: string | null;
}

export interface EmergencyStatus {
  isEmergency: boolean;
  message: string;
}

export interface RequestOtpResponse {
  otp_code?: string | number;
  message?: string;
}

export interface TranscribeAudioResponse {
  success?: boolean;
  text: string;
  language?: string;
  probability?: number;
}

export interface OfflineQueueItem {
  id: string;
  filename: string;
  base64Data: string;
  timestamp: string;
}
