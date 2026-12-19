import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { File } from 'expo-file-system';
import { STORAGE_KEYS } from '../constants/config';
import { getPendingCount, submitOfflinePrediction } from '../services/offlineApi';
import type { ImageAssetInput, OfflineQueueItem } from '../types/models';

const QUEUE_KEY = STORAGE_KEYS.OFFLINE_QUEUE;

export function useOfflineSync(farmerMobile: string) {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const getLocalQueue = useCallback(async (): Promise<OfflineQueueItem[]> => {
    try {
      const raw = await AsyncStorage.getItem(QUEUE_KEY);
      return raw ? (JSON.parse(raw) as OfflineQueueItem[]) : [];
    } catch {
      return [];
    }
  }, []);

  const enqueuePrediction = useCallback(
    async (filename: string, base64Data: string) => {
      const queue = await getLocalQueue();
      queue.push({
        id: Date.now().toString(),
        filename,
        base64Data,
        timestamp: new Date().toISOString(),
      });
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      setPendingCount(queue.length);
    },
    [getLocalQueue]
  );

  const syncQueue = useCallback(async () => {
    if (!isOnline || !farmerMobile) return;

    const queue = await getLocalQueue();
    if (queue.length === 0) {
      try {
        const data = await getPendingCount(farmerMobile);
        setPendingCount(data.pending_count || 0);
      } catch {
        // Ignore transient network errors while polling server queue count
      }
      return;
    }

    setIsSyncing(true);
    const newQueue: (OfflineQueueItem | null)[] = [...queue];

    for (let i = 0; i < queue.length; i += 1) {
      const item = queue[i];
      try {
        const b64 = item.base64Data.includes(',')
          ? item.base64Data.split(',')[1]
          : item.base64Data;
        await submitOfflinePrediction(farmerMobile, item.filename, b64);
        newQueue[i] = null;
      } catch (error) {
        console.error('Failed to sync offline item:', item.filename, error);
      }
    }

    const remainingQueue = newQueue.filter((item): item is OfflineQueueItem => item !== null);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remainingQueue));

    try {
      const data = await getPendingCount(farmerMobile);
      setPendingCount(remainingQueue.length + (data.pending_count || 0));
    } catch {
      setPendingCount(remainingQueue.length);
    }

    setIsSyncing(false);
  }, [farmerMobile, getLocalQueue, isOnline]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(connected);
    });

    NetInfo.fetch().then((state) => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(connected);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOnline) {
      syncQueue();
    } else {
      getLocalQueue().then((q) => setPendingCount(q.length));
    }
  }, [isOnline, syncQueue, getLocalQueue]);

  return {
    isOnline,
    isSyncing,
    pendingCount,
    enqueuePrediction,
    syncQueue,
  };
}

export async function imageAssetToBase64(asset: ImageAssetInput): Promise<string> {
  if (asset?.base64) {
    return asset.base64;
  }
  const file = new File(asset.uri);
  return file.base64();
}
