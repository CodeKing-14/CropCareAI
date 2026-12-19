import { apiClient } from './api';

export interface CheckEmergencyResponse {
  is_emergency: boolean;
  message: string;
}

export async function checkEmergency(
  farmerMobile: string,
  disease: string,
  confidence: number,
  expertMobile: string | null = null,
  predictionId: number | null = null
): Promise<CheckEmergencyResponse> {
  const response = await apiClient.post<CheckEmergencyResponse>('/emergency/check', {
    farmer_mobile: farmerMobile,
    disease,
    confidence,
    expert_mobile: expertMobile,
    prediction_id: predictionId,
  });
  return response.data;
}

export async function getEmergencyAlerts(expertMobile: string | null = null): Promise<unknown> {
  const url = expertMobile
    ? `/emergency/alerts?expert_mobile=${encodeURIComponent(expertMobile)}`
    : '/emergency/alerts';
  const response = await apiClient.get(url);
  return response.data;
}

export async function acknowledgeAlert(alertId: number): Promise<unknown> {
  const response = await apiClient.post('/emergency/alerts/acknowledge', {
    alert_id: alertId,
  });
  return response.data;
}
