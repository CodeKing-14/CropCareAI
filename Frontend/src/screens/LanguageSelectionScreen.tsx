import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PageShell from '../components/PageShell';
import { OptionCardButton } from '../components/AppButtons';
import { useAppState } from '../context/AppStateContext';
import { colors } from '../theme/theme';
import { languageOptions, t } from '../utils/i18n';
import type { RootStackParamList, SupportedLanguage } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Language'>;

export default function LanguageSelectionScreen({ navigation }: Props) {
  const { language, setLanguage } = useAppState();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleSelect = async (selectedLanguage: SupportedLanguage) => {
    await setLanguage(selectedLanguage);
    navigation.navigate('Role');
  };

  return (
    <PageShell>
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <Text style={styles.eyebrow}>{t('stepOne', language)}</Text>
        <Text style={styles.title}>{t('chooseLanguage', language)}</Text>
        <Text style={styles.subtitle}>{t('splashSubtitle', language)}</Text>

        <View style={styles.grid}>
          {languageOptions.map((option, index) => (
            <View key={option.value} style={styles.gridItem}>
              <OptionCardButton
                label={option.label}
                nativeLabel={option.native}
                delay={index * 60}
                onPress={() => handleSelect(option.value)}
              />
            </View>
          ))}
        </View>
      </Animated.View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 12,
    fontWeight: '700',
    color: colors.crop500,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 22,
  },
  gridItem: {
    width: '48%',
  },
});
