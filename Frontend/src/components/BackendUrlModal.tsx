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
import { getBackendUrl, setCustomBackendUrl } from '../services/api';
import { colors, radii } from '../theme/theme';
import { PrimaryButton, SecondaryButton } from './AppButtons';

interface BackendUrlModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: (url: string) => void;
}

export default function BackendUrlModal({ visible, onClose, onSaved }: BackendUrlModalProps) {
  const [urlInput, setUrlInput] = useState('');

  useEffect(() => {
    if (visible) {
      setUrlInput(getBackendUrl());
    }
  }, [visible]);

  const handleSave = async () => {
    const next = await setCustomBackendUrl(urlInput);
    onSaved?.(next);
    onClose();
  };

  const handleReset = async () => {
    const next = await setCustomBackendUrl('');
    setUrlInput(next);
    onSaved?.(next);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <MaterialIcons name="dns" size={20} color={colors.crop500} />
              <Text style={styles.title}>Backend Server URL</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.helper}>
            Must be reachable from your phone (e.g. your PC&apos;s Wi-Fi IP like{' '}
            <Text style={styles.code}>http://192.168.1.10:8000</Text>).
          </Text>

          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="http://192.168.1.10:8000"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />

          <View style={styles.actions}>
            <SecondaryButton title="Reset Auto" compact onPress={handleReset} style={{ flex: 1 }} />
            <PrimaryButton title="Save URL" compact onPress={handleSave} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 46, 34, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  helper: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
  },
  code: {
    fontWeight: '700',
    color: colors.crop600,
  },
  input: {
    minHeight: 48,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
