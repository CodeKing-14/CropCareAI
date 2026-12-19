import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/theme';

interface PendingUploadScreenProps {
  pendingCount: number;
  isSyncing: boolean;
  onSync: () => void;
}

export default function PendingUploadScreen({
  pendingCount,
  isSyncing,
  onSync,
}: PendingUploadScreenProps) {
  if (!pendingCount) return null;

  return (
    <View style={[styles.overlayCard, shadows.floating]}>
      <View style={styles.headerRow}>
        <MaterialIcons name="cloud-upload" size={22} color={colors.warningText} />
        <Text style={styles.title}>Pending Uploads</Text>
      </View>

      <Text style={styles.description}>
        You have {pendingCount} offline prediction{pendingCount > 1 ? 's' : ''} waiting to be
        synced to the server.
      </Text>

      <Pressable
        onPress={onSync}
        disabled={isSyncing}
        style={({ pressed }) => [
          styles.syncBtn,
          isSyncing && { opacity: 0.7 },
          pressed && !isSyncing && { opacity: 0.85 },
        ]}
      >
        {isSyncing ? (
          <View style={styles.btnContent}>
            <ActivityIndicator size="small" color={colors.warningText} />
            <Text style={styles.syncText}>Syncing...</Text>
          </View>
        ) : (
          <Text style={styles.syncText}>Sync Now</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayCard: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    zIndex: 100,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.warningText,
  },
  description: {
    fontSize: 13.5,
    color: colors.textMuted,
    lineHeight: 19,
  },
  syncBtn: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warningBorder,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncText: {
    color: colors.warningText,
    fontWeight: '700',
    fontSize: 14,
  },
});
