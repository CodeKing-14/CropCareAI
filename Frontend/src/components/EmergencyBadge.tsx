import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/theme';
import type { EmergencyStatus } from '../types/models';

interface EmergencyBadgeProps {
  emergencyStatus: EmergencyStatus | null;
}

export default function EmergencyBadge({ emergencyStatus }: EmergencyBadgeProps) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!emergencyStatus?.isEmergency) return undefined;

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        stiffness: 400,
        damping: 20,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.55,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [emergencyStatus, opacityAnim, pulseAnim, scaleAnim]);

  if (!emergencyStatus || !emergencyStatus.isEmergency) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        shadows.emergency,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Animated.View style={{ opacity: pulseAnim, marginTop: 2 }}>
        <MaterialIcons name="warning" size={24} color={colors.errorText} />
      </Animated.View>
      <View style={styles.textWrap}>
        <Text style={styles.title}>EMERGENCY ALERT</Text>
        <Text style={styles.message}>{emergencyStatus.message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 12,
    marginBottom: 12,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.errorText,
    marginBottom: 3,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.errorText,
  },
});
