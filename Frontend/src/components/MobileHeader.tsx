import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radii } from '../theme/theme';

interface MobileHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  onLogout?: () => void;
}

export default function MobileHeader({
  eyebrow,
  title,
  subtitle,
  onRefresh,
  refreshing = false,
  onLogout,
}: MobileHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textCol}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.actionsCol}>
        {onRefresh ? (
          <Pressable
            onPress={onRefresh}
            disabled={refreshing}
            accessibilityLabel="Refresh"
            style={({ pressed }) => [
              styles.iconBtn,
              refreshing && styles.disabled,
              pressed && !refreshing && styles.pressed,
            ]}
          >
            <MaterialIcons name="refresh" size={20} color={colors.crop600} />
          </Pressable>
        ) : null}

        {onLogout ? (
          <Pressable
            onPress={onLogout}
            accessibilityLabel="Logout"
            style={({ pressed }) => [
              styles.iconBtn,
              styles.logoutBtn,
              pressed && styles.pressed,
            ]}
          >
            <MaterialIcons name="logout" size={19} color={colors.errorText} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  textCol: {
    flex: 1,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.crop500,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 5,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  actionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.pillBg,
    borderWidth: 1,
    borderColor: colors.softBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
