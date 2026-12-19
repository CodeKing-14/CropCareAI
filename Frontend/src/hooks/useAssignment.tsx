import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { API_CONFIG } from '../constants/config';
import { getErrorMessage } from '../services/api';
import { assignNearestExpert, getAssignmentStatus } from '../services/assignmentApi';
import type { AssignmentStatus } from '../types/models';

const POLL_INTERVAL_MS = API_CONFIG.POLL_INTERVAL_MS;

export async function getCurrentGpsCoordinates(): Promise<{
  latitude: number;
  longitude: number;
}> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission is required to find the nearest expert.');
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export function useAssignment(farmerMobile: string, autoStart = true) {
  const [assignment, setAssignment] = useState<AssignmentStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!farmerMobile) return;
    try {
      const data = await getAssignmentStatus(farmerMobile);
      setAssignment(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not fetch assignment status'));
    }
  }, [farmerMobile]);

  const requestAssignment = useCallback(
    async (disease: string | null = null) => {
      if (!farmerMobile) return;
      setLoading(true);
      setError('');

      try {
        const { latitude, longitude } = await getCurrentGpsCoordinates();
        const data = await assignNearestExpert(farmerMobile, latitude, longitude, disease);
        setAssignment({
          has_assignment: data.status === 'assigned',
          status: data.status,
          expert_mobile: data.expert_mobile || null,
          distance_km: data.distance_km ?? null,
          assignment_id: data.assignment_id ?? null,
          message: data.message ?? null,
        });
      } catch (err) {
        setError(getErrorMessage(err, 'Assignment request failed'));
      } finally {
        setLoading(false);
      }
    },
    [farmerMobile]
  );

  useEffect(() => {
    if (!autoStart || !farmerMobile) return undefined;
    fetchStatus();
    intervalRef.current = setInterval(fetchStatus, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoStart, farmerMobile, fetchStatus]);

  return { assignment, loading, error, requestAssignment, refetch: fetchStatus };
}
