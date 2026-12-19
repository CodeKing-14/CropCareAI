import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Image,
  Pressable,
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
import {
  ConfidenceBar,
  LoadingSpinner,
  NoticeBanner,
} from '../components/AppButtons';
import ExpertAssignmentCard from '../components/ExpertAssignmentCard';
import OfflineSyncStatus from '../components/OfflineSyncStatus';
import PendingUploadScreen from '../components/PendingUploadScreen';
import EmergencyBadge from '../components/EmergencyBadge';
import ChatBubble from '../components/ChatBubble';
import { useAppState } from '../context/AppStateContext';
import {
  autoSendExpertResult,
  getErrorMessage,
  predictImage,
  sendChatMessage,
  transcribeAudio,
} from '../services/api';
import { assignNearestExpert } from '../services/assignmentApi';
import { getCurrentGpsCoordinates } from '../hooks/useAssignment';
import { imageAssetToBase64, useOfflineSync } from '../hooks/useOfflineSync';
import { useEmergencyCheck } from '../hooks/useEmergencyCheck';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { promptAndPickImage } from '../utils/pickImage';
import { colors, gradients, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type {
  FarmerChatMessage,
  FarmerTabParamList,
  ImageAssetInput,
  PredictionResult,
  RootStackParamList,
} from '../types/models';

type Props = CompositeScreenProps<
  BottomTabScreenProps<FarmerTabParamList, 'Chat'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function ChatScreen({ navigation }: Props) {
  const { authenticated, role, language, mobile, logout } = useAppState();
  const chatScrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  const [imageFile, setImageFile] = useState<ImageAssetInput | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<FarmerChatMessage[]>([]);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState('');

  const { isOnline, isSyncing, pendingCount, enqueuePrediction, syncQueue } =
    useOfflineSync(mobile);
  const { emergencyStatus, verifyEmergency, clearEmergency } = useEmergencyCheck(mobile);
  const { recording, startRecording, stopRecording } = useVoiceRecorder();

  useEffect(() => {
    if (!authenticated || role !== 'farmer') {
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] })
      );
    }
  }, [authenticated, navigation, role]);

  useEffect(() => {
    const timer = setTimeout(() => {
      chatScrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages]);

  const handleImagePick = async () => {
    try {
      const asset = await promptAndPickImage({ includeBase64: !isOnline });
      if (!asset) return;

      const filename = asset.fileName || `plant-${Date.now()}.jpg`;
      setImageFile({ ...asset, name: filename });
      setImagePreview(asset.uri);
      setLoadingPrediction(true);
      setError('');
      setPrediction(null);
      clearEmergency();

      if (!isOnline) {
        const b64 = await imageAssetToBase64(asset);
        await enqueuePrediction(filename, b64);
        setPrediction({ disease: 'Offline Prediction', confidence: 100 });
        setMessages((items) => [
          ...items,
          { sender: 'system', text: `Saved for offline sync: ${filename}` },
        ]);
      } else {
        const data = await predictImage(asset);
        setPrediction(data);
        verifyEmergency(data.disease, data.confidence);
        setMessages((items) => [
          ...items,
          {
            sender: 'system',
            text: `${t('predictionResult', language)}: ${data.disease} (${Number(
              data.confidence
            ).toFixed(1)}% ${t('confidenceLabel', language)})`,
          },
        ]);

        try {
          let lat = 0;
          let lon = 0;
          try {
            const coords = await getCurrentGpsCoordinates();
            lat = coords.latitude;
            lon = coords.longitude;
          } catch {
            // Fallback to 0,0 if user declines GPS
          }

          const assignmentResult = await assignNearestExpert(mobile, lat, lon, data.disease);
          if (assignmentResult.status === 'assigned' && assignmentResult.expert_mobile) {
            await autoSendExpertResult(
              mobile,
              assignmentResult.expert_mobile,
              data.disease,
              data.confidence
            );
            setMessages((items) => [
              ...items,
              {
                sender: 'system',
                text: `Auto-sent prediction result to assigned expert: ${assignmentResult.expert_mobile}`,
              },
            ]);
          }
        } catch (assignErr) {
          console.error('Auto assignment failed', assignErr);
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, t('failedPrediction', language)));
    } finally {
      setLoadingPrediction(false);
    }
  };

  const handleRecordToggle = async () => {
    setError('');
    if (recording) {
      try {
        const uri = await stopRecording();
        if (!uri) return;
        setLoadingAudio(true);
        const data = await transcribeAudio(uri, language);
        setChatInput(data.text);
        setMessages((items) => [...items, { sender: 'system', text: data.text }]);
      } catch (err) {
        setError(getErrorMessage(err, t('failedTranscription', language)));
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

  const handleSend = async () => {
    const text = chatInput.trim();
    if (!text && !prediction) {
      setError(t('enterMessage', language));
      return;
    }

    setLoadingChat(true);
    setError('');
    setMessages((items) => [
      ...items,
      { sender: 'farmer', text: text || t('typeQuestion', language) },
    ]);
    setChatInput('');

    try {
      const data = await sendChatMessage({
        message: text,
        disease: prediction?.disease,
        confidence: prediction?.confidence,
        language,
      });
      setMessages((items) => [
        ...items,
        { sender: 'ai', text: data.ai_response, details: data },
      ]);
    } catch (err) {
      setError(getErrorMessage(err, t('failedChat', language)));
    } finally {
      setLoadingChat(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Splash' }] })
    );
  };

  return (
    <PageShell
      withTabs
      footerOverlay={
        <PendingUploadScreen
          pendingCount={pendingCount}
          isSyncing={isSyncing}
          onSync={syncQueue}
        />
      }
    >
      <MobileHeader
        eyebrow={t('farmerDashboard', language)}
        title={t('aiCropChat', language)}
        subtitle={`${t('language', language)}: ${language}`}
        onLogout={handleLogout}
      />

      <OfflineSyncStatus farmerMobile={mobile} />
      <ExpertAssignmentCard farmerMobile={mobile} disease={prediction?.disease} />

      <Pressable
        onPress={handleImagePick}
        style={({ pressed }) => [styles.dropZonePress, pressed && { opacity: 0.9 }]}
      >
        <LinearGradient colors={gradients.optionCard} style={styles.dropZone}>
          <FontAwesome5 name="image" size={30} color={colors.crop500} style={styles.dropIcon} />
          <Text style={styles.dropTitle}>
            {imageFile ? imageFile.name : t('dropImage', language)}
          </Text>
          <Text style={styles.dropSubtitle}>{t('chooseImage', language)}</Text>

          {imagePreview ? (
            <Image source={{ uri: imagePreview }} style={styles.imagePreview} resizeMode="cover" />
          ) : null}

          {loadingPrediction ? (
            <LoadingSpinner label={t('predictingDisease', language)} />
          ) : null}
        </LinearGradient>
      </Pressable>

      {prediction ? (
        <LinearGradient colors={gradients.softCard} style={styles.resultCard}>
          <Text style={styles.resultHeading}>{t('predictionResult', language)}</Text>
          <EmergencyBadge emergencyStatus={emergencyStatus} />
          <Text style={styles.resultLine}>
            <Text style={styles.bold}>{t('disease', language)}: </Text>
            {prediction.disease}
          </Text>
          <Text style={styles.resultLine}>
            <Text style={styles.bold}>{t('confidence', language)}: </Text>
            {Number(prediction.confidence).toFixed(1)}%
          </Text>
          <ConfidenceBar value={prediction.confidence} />
        </LinearGradient>
      ) : null}

      <View style={styles.chatWindow}>
        <ScrollView
          ref={chatScrollRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          nestedScrollEnabled
        >
          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="image" size={34} color={colors.crop200} />
              <Text style={styles.emptyText}>{t('dropImage', language)}</Text>
            </View>
          ) : (
            messages.map((message, index) => (
              <ChatBubble
                key={`${message.sender}-${index}`}
                variant={message.sender}
                meta={
                  message.sender === 'ai'
                    ? t('aiAssistant', language)
                    : message.sender === 'farmer'
                    ? t('you', language)
                    : undefined
                }
                text={message.text}
                details={message.details}
                language={language}
              />
            ))
          )}
          {loadingChat ? <LoadingSpinner label="..." /> : null}
        </ScrollView>
      </View>

      <View style={styles.chatForm}>
        <Pressable
          onPress={handleRecordToggle}
          disabled={loadingAudio || loadingChat}
          style={[
            styles.iconBtn,
            recording && styles.iconBtnRecording,
            (loadingAudio || loadingChat) && styles.iconDisabled,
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
            loadingAudio ? t('transcribingVoice', language) : t('typeQuestion', language)
          }
          placeholderTextColor={colors.textSubtle}
          editable={!loadingAudio}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        <Pressable
          onPress={handleSend}
          disabled={loadingChat || (!chatInput.trim() && !prediction)}
          style={[
            styles.iconBtnWrapper,
            (loadingChat || (!chatInput.trim() && !prediction)) && styles.iconDisabled,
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
  dropZonePress: {
    marginTop: 12,
    borderRadius: radii.resultCard,
    overflow: 'hidden',
  },
  dropZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#b8d4be',
    borderRadius: radii.resultCard,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  dropIcon: {
    marginBottom: 10,
  },
  dropTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.textHeading,
    textAlign: 'center',
    marginBottom: 4,
  },
  dropSubtitle: {
    fontSize: 13.5,
    color: colors.textSubtle,
    textAlign: 'center',
  },
  imagePreview: {
    width: 190,
    height: 145,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.softBorder,
  },
  resultCard: {
    borderWidth: 1,
    borderColor: colors.softBorder,
    borderRadius: radii.resultCard,
    padding: 18,
    marginTop: 18,
  },
  resultHeading: {
    fontSize: 17.5,
    fontWeight: '700',
    color: colors.textHeading,
    marginBottom: 6,
  },
  resultLine: {
    fontSize: 14.5,
    color: colors.textCardBody,
    marginVertical: 3,
  },
  bold: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  chatWindow: {
    height: 290,
    marginTop: 18,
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
    paddingHorizontal: 10,
    fontSize: 14.5,
    color: colors.textPrimary,
  },
  iconBtnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  iconBtn: {
    width: 44,
    height: 44,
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
