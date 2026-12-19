import { apiClient } from './api';

export interface PendingCountResponse {
  pending_count: number;
}

export async function submitOfflinePrediction(
  farmerMobile: string,
  imageFilename: string,
  imageB64: string
): Promise<unknown> {
  const response = await apiClient.post('/offline/submit', {
    farmer_mobile: farmerMobile,
    image_filename: imageFilename,
    image_b64: imageB64,
  });
  return response.data;
}

export async function getOfflineQueue(farmerMobile: string): Promise<unknown> {
  const response = await apiClient.get(`/offline/queue/${farmerMobile}`);
  return response.data;
}

export async function getPendingCount(farmerMobile: string): Promise<PendingCountResponse> {
  const response = await apiClient.get<PendingCountResponse>(
    `/offline/queue/${farmerMobile}/pending-count`
  );
  return response.data;
}
