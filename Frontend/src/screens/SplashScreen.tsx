import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PageShell from '../components/PageShell';
import HeroIllustration from '../components/HeroIllustration';
import { PrimaryButton } from '../components/AppButtons';
import { useAppState } from '../context/AppStateContext';
import { colors, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type { RootStackParamList } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const { language } = useAppState();
  const cardScale = useRef(new Animated.Value(0.92)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const dotPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 0.5, duration: 750, useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 1, duration: 750, useNativeDriver: true }),
      ])
    );
    pulse.start();

    const timer = setTimeout(() => {
      navigation.replace('Language');
    }, 3500);

    return () => {
      clearTimeout(timer);
      pulse.stop();
    };
  }, [cardOpacity, cardScale, dotPulse, navigation]);

  return (
    <PageShell centered>
      <Animated.View
        style={[
          styles.heroBody,
          { opacity: cardOpacity, transform: [{ scale: cardScale }] },
        ]}
      >
        <View style={styles.logoRow}>
          <MaterialCommunityIcons name="sprout" size={24} color={colors.crop600} />
          <Text style={styles.eyebrow}>{t('appName', language)}</Text>
        </View>

        <Text style={styles.title}>{t('splashTitle', language)}</Text>
        <Text style={styles.subtitle}>{t('splashSubtitle', language)}</Text>

        <View style={styles.illustrationWrap}>
          <HeroIllustration height={220} />
        </View>

        <View style={styles.actionsRow}>
          <PrimaryButton
            title={t('startNow', language)}
            onPress={() => navigation.replace('Language')}
            style={styles.startBtn}
          />
        </View>

        <View style={styles.progressDots}>
          <View style={[styles.dot, styles.dotActive]} />
          <Animated.View style={[styles.dot, { opacity: dotPulse }]} />
          <Animated.View style={[styles.dot, { opacity: dotPulse }]} />
        </View>
      </Animated.View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  heroBody: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 2.2,
    fontSize: 13,
    fontWeight: '800',
    color: colors.crop600,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
    textAlign: 'center',
  },
  illustrationWrap: {
    width: '100%',
    marginVertical: 8,
  },
  actionsRow: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  startBtn: {
    minWidth: 180,
  },
  progressDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.crop200,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.crop500,
  },
});
