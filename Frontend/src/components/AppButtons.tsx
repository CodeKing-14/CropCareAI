import React, { useEffect, useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, shadows } from '../theme/theme';

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  compact?: boolean;
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  icon = null,
  style,
  textStyle,
  compact = false,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.buttonWrapper,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.primaryButton}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.primaryButton, compact && styles.compactButton]}
      >
        {icon}
        <Text style={[styles.primaryText, compact && styles.compactText, textStyle]}>
          {title}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  onPress,
  disabled = false,
  icon = null,
  style,
  textStyle,
  compact = false,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.secondaryButton,
        compact && styles.compactButton,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon}
      <Text style={[styles.secondaryText, compact && styles.compactText, textStyle]}>
        {title}
      </Text>
    </Pressable>
  );
}

interface OptionCardButtonProps {
  label: string;
  nativeLabel?: string;
  icon?: ReactNode;
  onPress: () => void;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

export function OptionCardButton({
  label,
  nativeLabel,
  icon,
  onPress,
  delay = 0,
  style,
}: OptionCardButtonProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, fadeAnim, slideAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        },
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.optionOuter}
      >
        <LinearGradient colors={gradients.optionCard} style={styles.optionInner}>
          {icon ? <View style={styles.optionIconWrap}>{icon}</View> : null}
          <Text style={styles.optionLabel}>{label}</Text>
          {nativeLabel ? <Text style={styles.optionNative}>{nativeLabel}</Text> : null}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

interface ConfidenceBarProps {
  value?: number;
  style?: StyleProp<ViewStyle>;
}

export function ConfidenceBar({ value = 0, style }: ConfidenceBarProps) {
  const clamped = Math.max(0, Math.min(Number(value) || 0, 100));
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: clamped,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [clamped, widthAnim]);

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.confidenceTrack, style]}>
      <Animated.View style={[styles.confidenceFillWrap, { width: widthInterpolated }]}>
        <LinearGradient
          colors={gradients.confidenceFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.confidenceFill}
        />
      </Animated.View>
    </View>
  );
}

interface NoticeBannerProps {
  type?: 'error' | 'success' | 'info';
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function NoticeBanner({ type = 'info', children, style }: NoticeBannerProps) {
  const palette =
    type === 'error'
      ? { bg: colors.errorBg, border: colors.errorBorder, text: colors.errorText }
      : type === 'success'
      ? { bg: colors.successBg, border: colors.successBorder, text: colors.successText }
      : { bg: colors.infoBg, border: colors.infoBorder, text: colors.infoText };

  return (
    <View
      style={[
        styles.notice,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {typeof children === 'string' ? (
        <Text style={[styles.noticeText, { color: palette.text }]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

interface LoadingSpinnerProps {
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function LoadingSpinner({ label, style }: LoadingSpinnerProps) {
  return (
    <View style={[styles.loadingRow, style]}>
      <ActivityIndicator size="small" color={colors.crop500} />
      {label ? <Text style={styles.loadingText}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonWrapper: {
    borderRadius: radii.button,
    overflow: 'hidden',
    ...shadows.soft,
  },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radii.button,
  },
  primaryText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: radii.button,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#c9d9cc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  secondaryText: {
    color: colors.crop600,
    fontSize: 14,
    fontWeight: '700',
  },
  compactButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  compactText: {
    fontSize: 13,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  optionOuter: {
    borderRadius: radii.button,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.optionBorder,
  },
  optionInner: {
    minHeight: 112,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  optionIconWrap: {
    marginBottom: 4,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textDark,
    textAlign: 'center',
  },
  optionNative: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSubtle,
    textAlign: 'center',
  },
  confidenceTrack: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.softBorder,
    overflow: 'hidden',
    marginTop: 12,
  },
  confidenceFillWrap: {
    height: '100%',
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  confidenceFill: {
    flex: 1,
  },
  notice: {
    marginTop: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: radii.button,
    borderWidth: 1,
  },
  noticeText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  loadingText: {
    color: colors.crop500,
    fontWeight: '600',
    fontSize: 14,
  },
});
