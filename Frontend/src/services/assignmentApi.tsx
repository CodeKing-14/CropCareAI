import { apiClient } from './api';
import type { AssignmentStatus } from '../types/models';

export interface AssignNearestExpertResponse {
  status: string;
  expert_mobile?: string | null;
  distance_km?: number | null;
  assignment_id?: number | string | null;
  message?: string | null;
}

export async function upsertExpertLocation(
  mobileNumber: string,
  latitude: number,
  longitude: number,
  isAvailable = true
): Promise<unknown> {
  const response = await apiClient.post('/assignment/expert-location', {
    mobile_number: mobileNumber,
    latitude,
    longitude,
    is_available: isAvailable,
  });
  return response.data;
}

export async function assignNearestExpert(
  farmerMobile: string,
  farmerLat: number,
  farmerLon: number,
  disease: string | null = null
): Promise<AssignNearestExpertResponse> {
  const response = await apiClient.post<AssignNearestExpertResponse>('/assignment/assign', {
    farmer_mobile: farmerMobile,
    farmer_latitude: farmerLat,
    farmer_longitude: farmerLon,
    disease,
  });
  return response.data;
}

export async function getAssignmentStatus(farmerMobile: string): Promise<AssignmentStatus> {
  const response = await apiClient.get<AssignmentStatus>(`/assignment/status/${farmerMobile}`);
  return response.data;
}

export async function getPendingQueue(): Promise<unknown> {
  const response = await apiClient.get('/assignment/pending-queue');
  return response.data;
}
