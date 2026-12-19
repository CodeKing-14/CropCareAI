import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PageShell from '../components/PageShell';
import { OptionCardButton, SecondaryButton } from '../components/AppButtons';
import { useAppState } from '../context/AppStateContext';
import { colors } from '../theme/theme';
import { t } from '../utils/i18n';
import type { RootStackParamList, UserRole } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Role'>;

export default function RoleSelectionScreen({ navigation }: Props) {
  const { language, setRole } = useAppState();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleSelect = async (selectedRole: Exclude<UserRole, ''>) => {
    await setRole(selectedRole);
    navigation.navigate('Login');
  };

  return (
    <PageShell>
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <Text style={styles.eyebrow}>
          {t('stepTwo', language)} · {t('selectedLanguage', language)}: {language}
        </Text>
        <Text style={styles.title}>{t('whoAreYou', language)}</Text>
        <Text style={styles.subtitle}>{t('splashSubtitle', language)}</Text>

        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <OptionCardButton
              label={t('farmer', language)}
              delay={0}
              onPress={() => handleSelect('farmer')}
              icon={
                <MaterialCommunityIcons
                  name="tractor-variant"
                  size={34}
                  color={colors.crop500}
                />
              }
            />
          </View>

          <View style={styles.gridItem}>
            <OptionCardButton
              label={t('expert', language)}
              delay={100}
              onPress={() => handleSelect('expert')}
              icon={<FontAwesome5 name="user-tie" size={30} color={colors.crop500} />}
            />
          </View>
        </View>

        <View style={styles.footerRow}>
          <SecondaryButton
            title={t('chooseLanguage', language)}
            compact
            onPress={() => navigation.navigate('Language')}
          />
        </View>
      </Animated.View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 1.8,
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
    gap: 12,
    marginTop: 24,
  },
  gridItem: {
    flex: 1,
  },
  footerRow: {
    marginTop: 20,
    alignItems: 'flex-start',
  },
});
