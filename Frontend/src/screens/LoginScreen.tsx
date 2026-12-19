import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PageShell from '../components/PageShell';
import BackendUrlModal from '../components/BackendUrlModal';
import { NoticeBanner, PrimaryButton, SecondaryButton } from '../components/AppButtons';
import { CROP_SPECIALTIES } from '../constants/config';
import { useAppState } from '../context/AppStateContext';
import { getBackendUrl, getErrorMessage, requestOtp, verifyOtp } from '../services/api';
import { colors, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type { RootStackParamList } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { role, language, setMobile, setAuthenticated } = useAppState();

  const [mobileInput, setMobileInput] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [specialtyModalOpen, setSpecialtyModalOpen] = useState(false);
  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const [backendUrl, setBackendUrl] = useState(getBackendUrl());

  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpRequested, setOtpRequested] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  useEffect(() => {
    if (!role) {
      navigation.replace('Role');
    }
  }, [navigation, role]);

  useEffect(() => {
    if (devOtp) {
      setOtp(devOtp);
    }
  }, [devOtp]);

  const handleRequestOtp = async () => {
    setLoading(true);
    setError('');
    setStatus('');
    setOtp('');
    setDevOtp('');

    try {
      const data = await requestOtp(
        mobileInput.trim(),
        role,
        language,
        role === 'expert' ? specialty : null
      );
      setOtpRequested(true);
      if (data.otp_code) {
        setDevOtp(String(data.otp_code));
      }
      setStatus(t('otpSent', language));
    } catch (err) {
      setError(getErrorMessage(err, t('failedOtp', language)));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setError('');
    setStatus('');

    try {
      await verifyOtp(mobileInput.trim(), role, otp.trim());
      await setMobile(mobileInput.trim());
      await setAuthenticated(true);
      navigation.reset({
        index: 0,
        routes: [{ name: role === 'expert' ? 'ExpertTabs' : 'FarmerTabs' }],
      });
    } catch (err) {
      setError(getErrorMessage(err, t('failedVerify', language)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <Text style={styles.eyebrow}>
        {t('stepThree', language)} · {t('loginMode', language)}:{' '}
        {role === 'expert' ? t('expert', language) : t('farmer', language)}
      </Text>
      <Text style={styles.title}>{t('signInOtp', language)}</Text>
      <Text style={styles.subtitle}>
        {t('language', language)}: {language}
      </Text>

      <View style={styles.formStack}>
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <MaterialIcons name="phone-android" size={18} color={colors.textPrimary} />
            <Text style={styles.fieldLabel}>{t('mobileNumber', language)}</Text>
          </View>
          <TextInput
            style={[styles.input, otpRequested && styles.inputDisabled]}
            keyboardType="number-pad"
            value={mobileInput}
            onChangeText={(val) => setMobileInput(val.replace(/\D/g, '').slice(0, 10))}
            placeholder={t('mobilePlaceholder', language)}
            placeholderTextColor={colors.textSubtle}
            maxLength={10}
            editable={!otpRequested}
          />
        </View>

        {role === 'expert' ? (
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialIcons name="security" size={18} color={colors.textPrimary} />
              <Text style={styles.fieldLabel}>Crop Specialty</Text>
            </View>
            <Pressable
              disabled={otpRequested}
              onPress={() => setSpecialtyModalOpen(true)}
              style={[styles.selectInput, otpRequested && styles.inputDisabled]}
            >
              <Text style={[styles.selectText, !specialty && styles.placeholderText]}>
                {specialty || 'Select a specialty...'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.textMuted} />
            </Pressable>
          </View>
        ) : null}

        <PrimaryButton
          title={
            loading && !otpRequested
              ? t('sendingOtp', language)
              : otpRequested
              ? t('resendOtp', language)
              : t('requestOtp', language)
          }
          icon={
            otpRequested ? (
              <MaterialIcons name="refresh" size={19} color={colors.white} />
            ) : null
          }
          onPress={handleRequestOtp}
          disabled={
            loading ||
            mobileInput.trim().length < 10 ||
            (role === 'expert' && !specialty)
          }
        />

        {otpRequested ? (
          <View style={styles.otpSection}>
            {devOtp ? (
              <NoticeBanner type="info">
                <View style={styles.devOtpCenter}>
                  <View style={styles.labelRow}>
                    <MaterialIcons name="security" size={18} color={colors.infoText} />
                    <Text style={styles.devOtpTitle}>Your OTP: {devOtp}</Text>
                  </View>
                  <Text style={styles.devOtpSub}>
                    (auto-filled below — remove in production)
                  </Text>
                </View>
              </NoticeBanner>
            ) : null}

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <MaterialIcons name="sms" size={18} color={colors.textPrimary} />
                <Text style={styles.fieldLabel}>{t('otpCode', language)}</Text>
              </View>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={otp}
                onChangeText={(val) => setOtp(val.replace(/\D/g, '').slice(0, 6))}
                placeholder={t('otpPlaceholder', language)}
                placeholderTextColor={colors.textSubtle}
                maxLength={6}
              />
            </View>

            <PrimaryButton
              title={loading ? t('verifying', language) : t('verifyOtp', language)}
              onPress={handleVerifyOtp}
              disabled={loading || otp.trim().length < 6}
            />
          </View>
        ) : null}
      </View>

      {status ? <NoticeBanner type="success">{status}</NoticeBanner> : null}
      {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

      <View style={styles.bottomActions}>
        <SecondaryButton
          title={t('changeRole', language)}
          onPress={() => navigation.navigate('Role')}
        />

        <Pressable onPress={() => setUrlModalOpen(true)} style={styles.serverPill}>
          <MaterialIcons name="dns" size={14} color={colors.crop600} />
          <Text style={styles.serverPillText} numberOfLines={1}>
            API: {backendUrl} (Tap to change)
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={specialtyModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSpecialtyModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSpecialtyModalOpen(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Crop Specialty</Text>
            {CROP_SPECIALTIES.map((item) => {
              const active = specialty === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    setSpecialty(item);
                    setSpecialtyModalOpen(false);
                  }}
                  style={[styles.modalOption, active && styles.modalOptionActive]}
                >
                  <Text style={[styles.modalOptionText, active && styles.modalOptionTextActive]}>
                    {item}
                  </Text>
                  {active ? (
                    <MaterialIcons name="check" size={20} color={colors.crop600} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      <BackendUrlModal
        visible={urlModalOpen}
        onClose={() => setUrlModalOpen(false)}
        onSaved={(next) => setBackendUrl(next)}
      />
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
    marginTop: 8,
    color: colors.textMuted,
    fontSize: 15,
  },
  formStack: {
    marginTop: 20,
    gap: 14,
  },
  fieldGroup: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  fieldLabel: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#28332b',
  },
  input: {
    minHeight: 54,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.textPrimary,
  },
  selectInput: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.softBorder,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 15.5,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  placeholderText: {
    color: colors.textSubtle,
  },
  inputDisabled: {
    opacity: 0.65,
  },
  otpSection: {
    gap: 12,
    marginTop: 4,
  },
  devOtpCenter: {
    alignItems: 'center',
    gap: 4,
  },
  devOtpTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.infoText,
  },
  devOtpSub: {
    fontSize: 12,
    color: colors.infoText,
    opacity: 0.8,
  },
  bottomActions: {
    marginTop: 18,
    gap: 12,
  },
  serverPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.pillBg,
  },
  serverPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.crop600,
    flexShrink: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 46, 34, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    gap: 6,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  modalOption: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionActive: {
    backgroundColor: colors.crop50,
  },
  modalOptionText: {
    fontSize: 15.5,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalOptionTextActive: {
    color: colors.crop600,
    fontWeight: '700',
  },
});
