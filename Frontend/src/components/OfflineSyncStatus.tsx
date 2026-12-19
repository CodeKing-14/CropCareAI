import React, { type ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { colors, radii } from '../theme/theme';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

interface OfflineSyncStatusProps {
  farmerMobile: string;
}

export default function OfflineSyncStatus({ farmerMobile }: OfflineSyncStatusProps) {
  const { isOnline, isSyncing, pendingCount } = useOfflineSync(farmerMobile);

  let iconName: MaterialIconName = 'cloud-done';
  let text = 'Synced Successfully';
  let bgColor: string = colors.successBg;
  let color: string = colors.successText;
  let border: string = colors.successBorder;

  if (!isOnline) {
    iconName = 'cloud-off';
    text = 'Offline Prediction (No Internet)';
    bgColor = colors.errorBg;
    color = colors.errorStrong;
    border = colors.errorBorder;
  } else if (isSyncing) {
    iconName = 'sync';
    text = 'Syncing...';
    bgColor = colors.infoBg;
    color = colors.infoText;
    border = colors.infoBorder;
  } else if (pendingCount > 0) {
    iconName = 'cloud-upload';
    text = `Pending Sync (${pendingCount})`;
    bgColor = colors.warningBg;
    color = colors.warningText;
    border = colors.warningBorder;
  } else {
    return null;
  }

  return (
    <View style={[styles.pill, { backgroundColor: bgColor, borderColor: border }]}>
      <MaterialIcons name={iconName} size={16} color={color} />
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    marginBottom: 10,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
});
