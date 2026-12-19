import { useCallback, useState } from 'react';
import { checkEmergency } from '../services/emergencyApi';
import type { EmergencyStatus } from '../types/models';

export function useEmergencyCheck(farmerMobile: string) {
  const [emergencyStatus, setEmergencyStatus] = useState<EmergencyStatus | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const verifyEmergency = useCallback(
    async (disease: string, confidence: number) => {
      if (!farmerMobile || !disease) return;

      setIsChecking(true);
      setEmergencyStatus(null);

      try {
        const result = await checkEmergency(farmerMobile, disease, confidence);
        if (result.is_emergency) {
          setEmergencyStatus({
            isEmergency: true,
            message: result.message,
          });
        }
      } catch (error) {
        console.error('Failed to check emergency status:', error);
      } finally {
        setIsChecking(false);
      }
    },
    [farmerMobile]
  );

  const clearEmergency = useCallback(() => {
    setEmergencyStatus(null);
  }, []);

  return {
    emergencyStatus,
    isChecking,
    verifyEmergency,
    clearEmergency,
  };
}
