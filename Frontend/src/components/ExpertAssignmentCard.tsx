import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAssignment } from '../hooks/useAssignment';
import { colors, gradients, radii } from '../theme/theme';

interface StatusPalette {
  bg: string;
  color: string;
  border: string;
}

const STATUS_COLOURS: Record<string, StatusPalette> = {
  assigned: { bg: colors.successBg, color: colors.successText, border: colors.successBorder },
  pending: { bg: colors.warningBg, color: colors.warningDark, border: colors.warningBorder },
  completed: { bg: colors.infoBg, color: colors.infoText, border: colors.infoBorder },
};

interface ExpertAssignmentCardProps {
  farmerMobile: string;
  disease?: string;
}

export default function ExpertAssignmentCard({
  farmerMobile,
  disease,
}: ExpertAssignmentCardProps) {
  const { assignment, loading, error, requestAssignment } = useAssignment(farmerMobile, true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const statusStyle = assignment?.status
    ? STATUS_COLOURS[assignment.status] || STATUS_COLOURS.pending
    : null;

  const badgeText =
    assignment?.status === 'assigned'
      ? '✓ Assigned'
      : assignment?.status === 'pending'
      ? '⏳ Pending Queue'
      : assignment?.status === 'completed'
      ? '✅ Completed'
      : assignment?.status;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <LinearGradient colors={gradients.softCard} style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>EXPERT ASSIGNMENT</Text>
          <Pressable
            onPress={() => requestAssignment(disease || null)}
            disabled={loading}
            style={({ pressed }) => [
              styles.refreshBtn,
              pressed && !loading && { opacity: 0.75 },
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.crop600} />
            ) : (
              <MaterialIcons name="refresh" size={18} color={colors.crop600} />
            )}
          </Pressable>
        </View>

        {!assignment && !loading && !error && (
          <View style={styles.emptyRow}>
            <MaterialIcons name="location-on" size={18} color={colors.crop500} />
            <Text style={styles.subtitle}>
              Tap refresh to find the nearest available expert using your GPS location.
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.spinnerRow}>
            <ActivityIndicator size="small" color={colors.crop500} />
            <Text style={styles.subtitle}>Finding nearest expert…</Text>
          </View>
        )}

        {Boolean(error) && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {assignment && !loading && (
          <View style={styles.infoGrid}>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: statusStyle?.bg || colors.warningBg,
                    borderColor: statusStyle?.border || colors.warningBorder,
                  },
                ]}
              >
                <Text
                  style={[styles.badgeText, { color: statusStyle?.color || colors.warningDark }]}
                >
                  {badgeText}
                </Text>
              </View>
            </View>

            {assignment.expert_mobile ? (
              <View style={styles.infoRow}>
                <MaterialIcons
                  name="person"
                  size={19}
                  color={colors.crop500}
                  style={styles.rowIcon}
                />
                <View style={styles.rowContent}>
                  <Text style={styles.label}>ASSIGNED EXPERT</Text>
                  <Text style={styles.value}>{assignment.expert_mobile}</Text>
                </View>
              </View>
            ) : null}

            {assignment.distance_km != null ? (
              <View style={styles.infoRow}>
                <MaterialIcons
                  name="location-on"
                  size={19}
                  color={colors.crop500}
                  style={styles.rowIcon}
                />
                <View style={styles.rowContent}>
                  <Text style={styles.label}>DISTANCE</Text>
                  <Text style={styles.value}>{assignment.distance_km} km away</Text>
                </View>
              </View>
            ) : null}

            {assignment.message ? (
              <View style={styles.infoRow}>
                <MaterialIcons
                  name="schedule"
                  size={19}
                  color={colors.crop500}
                  style={styles.rowIcon}
                />
                <Text style={[styles.value, styles.messageText]}>{assignment.message}</Text>
              </View>
            ) : null}
          </View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 18,
    borderRadius: radii.resultCard,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.softBorder,
  },
  card: {
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    fontSize: 11,
    fontWeight: '700',
    color: colors.crop500,
  },
  refreshBtn: {
    backgroundColor: colors.pillBg,
    borderRadius: 10,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  subtitle: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 13.5,
    lineHeight: 19,
  },
  spinnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  errorText: {
    color: colors.errorText,
    fontSize: 13,
    fontWeight: '600',
  },
  infoGrid: {
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  rowIcon: {
    marginTop: 2,
  },
  rowContent: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.7,
    fontWeight: '700',
    color: colors.textSubtle,
    marginBottom: 2,
  },
  value: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  messageText: {
    flex: 1,
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
});
