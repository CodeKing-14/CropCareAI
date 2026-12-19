import React, { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';
import { CommonActions, type CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PageShell from '../components/PageShell';
import MobileHeader from '../components/MobileHeader';
import ChatBubble from '../components/ChatBubble';
import {
  LoadingSpinner,
  NoticeBanner,
  PrimaryButton,
  SecondaryButton,
} from '../components/AppButtons';
import { API_CONFIG } from '../constants/config';
import { useAppState } from '../context/AppStateContext';
import {
  getErrorMessage,
  getExpertMessages,
  sendExpertImage,
  sendExpertMessage,
  sendExpertVoice,
  transcribeAudio,
} from '../services/api';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { promptAndPickImage } from '../utils/pickImage';
import { colors, gradients, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type {
  ExpertMessageItem,
  ExpertTabParamList,
  FarmerTabParamList,
  RootStackParamList,
} from '../types/models';

type Props = CompositeScreenProps<
  BottomTabScreenProps<FarmerTabParamList & ExpertTabParamList, 'ExpertChat'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function ExpertChatScreen({ navigation }: Props) {
  const { authenticated, role, language, mobile, logout } = useAppState();
  const chatScrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  const [messages, setMessages] = useState<ExpertMessageItem[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [error, setError] = useState('');

  const { recording, startRecording, stopRecording } = useVoiceRecorder();

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getExpertMessages();
      setMessages(data);
    } catch (err) {
      setError(getErrorMessage(err, t('failedMessages', language)));
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    if (!authenticated) {
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] })
      );
      return undefined;
    }
    loadMessages();
    const interval = setInterval(loadMessages, API_CONFIG.POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [authenticated, loadMessages, navigation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      chatScrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages]);

  const farmerMobiles = useMemo(() => {
    return [
      ...new Set(
        messages
          .map((m) => (m.sender_role === 'farmer' ? m.sender_mobile : m.recipient_mobile))
          .filter((item): item is string => Boolean(item))
      ),
    ];
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter(
      (m) =>
        role === 'farmer' ||
        !selectedFarmer ||
        m.sender_mobile === selectedFarmer ||
        m.recipient_mobile === selectedFarmer
    );
  }, [messages, role, selectedFarmer]);

  const handleSendText = async () => {
    const text = chatInput.trim();
    if (!text) return;

    setSending(true);
    setError('');
    try {
      const message = await sendExpertMessage({
        sender_role: role,
        sender_mobile: mobile,
        recipient_mobile: role === 'expert' ? selectedFarmer : null,
        content: text,
      });
      setMessages((items) => [...items, message]);
      setChatInput('');
    } catch (err) {
      setError(getErrorMessage(err, t('failedSend', language)));
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async () => {
    try {
      const asset = await promptAndPickImage({ includeBase64: false });
      if (!asset) return;
      setSending(true);
      setError('');
      const message = await sendExpertImage(
        role,
        mobile,
        asset,
        role === 'expert' ? selectedFarmer : null
      );
      setMessages((items) => [...items, message]);
    } catch (err) {
      setError(getErrorMessage(err, t('failedSend', language)));
    } finally {
      setSending(false);
    }
  };

  const handleRecord = async () => {
    setError('');
    if (recording) {
      try {
        const uri = await stopRecording();
        if (!uri) return;
        setLoadingAudio(true);
        let transcription = '';
        try {
          const data = await transcribeAudio(uri, language);
          transcription = data.text;
          setChatInput(data.text);
        } catch {
          transcription = '';
        }
        const message = await sendExpertVoice(
          role,
          mobile,
          uri,
          transcription,
          role === 'expert' ? selectedFarmer : null
        );
        setMessages((items) => [...items, message]);
      } catch (err) {
        setError(getErrorMessage(err, t('failedSend', language)));
      } finally {
        setLoadingAudio(false);
      }
      return;
    }

    try {
      await startRecording();
    } catch (err) {
      setError(getErrorMessage(err, t('voiceUnsupported', language)));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Splash' }] })
    );
  };

  const renderMessageBody = (message: ExpertMessageItem) => {
    if (message.message_type === 'image') {
      const filename = String(message.content || '').split(/[/\\]/).pop();
      const textColor = message.sender_role === role ? colors.white : colors.textDark;
      return (
        <View>
          <Text style={[styles.typeMeta, { color: textColor }]}>
            {t('imageSharing', language)}
          </Text>
          <Text style={[styles.bodyText, { color: textColor }]}>
            {t('imageUploaded', language)}: {filename}
          </Text>
        </View>
      );
    }

    if (message.message_type === 'voice') {
      const textColor = message.sender_role === role ? colors.white : colors.textDark;
      return (
        <View>
          <Text style={[styles.typeMeta, { color: textColor }]}>
            {t('voiceMessage', language)}
          </Text>
          <Text style={[styles.bodyText, { color: textColor }]}>{message.content}</Text>
        </View>
      );
    }

    return null;
  };

  return (
    <PageShell
      withTabs
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={loadMessages}
          tintColor={colors.crop500}
          colors={[colors.crop500]}
        />
      }
    >
      <MobileHeader
        eyebrow={
          role === 'expert'
            ? t('expertDashboard', language)
            : t('farmerDashboard', language)
        }
        title={t('expertSupport', language)}
        subtitle={t('expertSubtitle', language)}
        onRefresh={loadMessages}
        refreshing={loading}
        onLogout={handleLogout}
      />

      <View style={styles.featurePills}>
        <View style={styles.featurePill}>
          <FontAwesome5 name="comments" size={12} color={colors.crop600} />
          <Text style={styles.featurePillText}>{t('textMessaging', language)}</Text>
        </View>
        <View style={styles.featurePill}>
          <FontAwesome5 name="image" size={12} color={colors.crop600} />
          <Text style={styles.featurePillText}>{t('imageSharing', language)}</Text>
        </View>
        <View style={styles.featurePill}>
          <FontAwesome5 name="microphone" size={12} color={colors.crop600} />
          <Text style={styles.featurePillText}>{t('voiceRecording', language)}</Text>
        </View>
      </View>

      <Text style={styles.readySubtitle}>{t('readyExpert', language)}</Text>

      {role === 'expert' && farmerMobiles.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.farmerChipsRow}
        >
          {farmerMobiles.map((farmerMobile) => {
            const active = selectedFarmer === farmerMobile;
            return active ? (
              <PrimaryButton
                key={farmerMobile}
                compact
                title={`Farmer: ${farmerMobile}`}
                onPress={() => setSelectedFarmer(farmerMobile)}
              />
            ) : (
              <SecondaryButton
                key={farmerMobile}
                compact
                title={`Farmer: ${farmerMobile}`}
                onPress={() => setSelectedFarmer(farmerMobile)}
              />
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.chatWindow}>
        <ScrollView
          ref={chatScrollRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          nestedScrollEnabled
        >
          {loading && messages.length === 0 ? (
            <LoadingSpinner label={t('loadingMessages', language)} />
          ) : null}

          {!loading && messages.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="comments" size={34} color={colors.crop200} />
              <Text style={styles.emptyText}>{t('noMessages', language)}</Text>
            </View>
          ) : null}

          {filteredMessages.map((message) => (
            <ChatBubble
              key={message.id}
              variant={message.sender_role === role ? 'user' : message.sender_role}
              meta={`${
                message.sender_role === 'farmer'
                  ? t('farmer', language)
                  : t('expert', language)
              } · ${message.sender_mobile}`}
              text={message.content}
              language={language}
            >
              {renderMessageBody(message)}
            </ChatBubble>
          ))}
        </ScrollView>
      </View>

      <View style={styles.chatForm}>
        <Pressable
          onPress={handleImageUpload}
          disabled={sending}
          style={[styles.iconBtn, sending && styles.iconDisabled]}
        >
          <FontAwesome5 name="image" size={16} color={colors.crop600} />
        </Pressable>

        <Pressable
          onPress={handleRecord}
          disabled={loadingAudio || sending}
          style={[
            styles.iconBtn,
            recording && styles.iconBtnRecording,
            (loadingAudio || sending) && styles.iconDisabled,
          ]}
        >
          <FontAwesome5
            name={recording ? 'stop' : 'microphone'}
            size={16}
            color={recording ? colors.errorStrong : colors.crop600}
          />
        </Pressable>

        <TextInput
          style={styles.chatInput}
          value={chatInput}
          onChangeText={setChatInput}
          placeholder={
            loadingAudio ? t('transcribingVoice', language) : t('expertPlaceholder', language)
          }
          placeholderTextColor={colors.textSubtle}
          editable={!loadingAudio}
          returnKeyType="send"
          onSubmitEditing={handleSendText}
        />

        <Pressable
          onPress={handleSendText}
          disabled={sending || !chatInput.trim() || (role === 'expert' && !selectedFarmer)}
          style={[
            styles.iconBtnWrapper,
            (sending || !chatInput.trim() || (role === 'expert' && !selectedFarmer)) &&
              styles.iconDisabled,
          ]}
        >
          <LinearGradient colors={gradients.primaryButton} style={styles.iconBtn}>
            <FontAwesome5 name="paper-plane" size={15} color={colors.white} />
          </LinearGradient>
        </Pressable>
      </View>

      {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.pillBg,
  },
  featurePillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.crop600,
  },
  readySubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  farmerChipsRow: {
    gap: 8,
    paddingBottom: 10,
  },
  chatWindow: {
    height: 330,
    borderRadius: radii.resultCard,
    backgroundColor: colors.chatWindowBg,
    borderWidth: 1,
    borderColor: colors.chatWindowBorder,
    overflow: 'hidden',
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    padding: 14,
    gap: 10,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    gap: 10,
  },
  emptyText: {
    color: colors.textSubtle,
    fontSize: 14,
    textAlign: 'center',
  },
  typeMeta: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    opacity: 0.8,
    marginBottom: 3,
  },
  bodyText: {
    fontSize: 14.5,
    lineHeight: 21,
  },
  chatForm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 7,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 20,
  },
  chatInput: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 8,
    fontSize: 14.5,
    color: colors.textPrimary,
  },
  iconBtnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.pillBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnRecording: {
    backgroundColor: colors.errorBg,
  },
  iconDisabled: {
    opacity: 0.45,
  },
});
