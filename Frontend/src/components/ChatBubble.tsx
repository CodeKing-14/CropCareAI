import React, { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type { ChatDetails, SupportedLanguage } from '../types/models';

export type ChatBubbleVariant = 'farmer' | 'user' | 'expert' | 'ai' | 'system';

interface ChatBubbleProps {
  variant?: ChatBubbleVariant;
  meta?: string;
  text?: string;
  details?: ChatDetails;
  language?: SupportedLanguage;
  children?: ReactNode;
}

export default function ChatBubble({
  variant = 'ai',
  meta,
  text,
  details,
  language,
  children,
}: ChatBubbleProps) {
  if (variant === 'system') {
    return (
      <View style={styles.systemBubble}>
        <Text style={styles.systemText}>{text}</Text>
      </View>
    );
  }

  if (variant === 'farmer' || variant === 'user') {
    return (
      <LinearGradient
        colors={gradients.primaryButton}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.bubble, styles.userBubble]}
      >
        {meta ? <Text style={[styles.meta, styles.userMeta]}>{meta}</Text> : null}
        {children || <Text style={styles.userText}>{text}</Text>}
      </LinearGradient>
    );
  }

  const isAi = variant === 'ai';

  return (
    <View style={[styles.bubble, isAi ? styles.aiBubble : styles.expertBubble]}>
      {meta ? <Text style={[styles.meta, styles.lightMeta]}>{meta}</Text> : null}
      {children || <Text style={styles.lightText}>{text}</Text>}

      {details ? (
        <View style={styles.adviceGrid}>
          {details.medicine_recommendation ? (
            <View style={styles.adviceItem}>
              <Text style={styles.adviceLabel}>{t('medicine', language)}</Text>
              <Text style={styles.adviceBody}>{details.medicine_recommendation}</Text>
            </View>
          ) : null}

          {Array.isArray(details.treatment_steps) && details.treatment_steps.length > 0 ? (
            <View style={styles.adviceItem}>
              <Text style={styles.adviceLabel}>{t('treatment', language)}</Text>
              {details.treatment_steps.map((step, idx) => (
                <Text key={`${idx}-${step}`} style={styles.adviceBody}>
                  {idx + 1}. {step}
                </Text>
              ))}
            </View>
          ) : null}

          {Array.isArray(details.precautions) && details.precautions.length > 0 ? (
            <View style={styles.adviceItem}>
              <Text style={styles.adviceLabel}>{t('precautions', language)}</Text>
              {details.precautions.map((item, idx) => (
                <Text key={`${idx}-${item}`} style={styles.adviceBody}>
                  {idx + 1}. {item}
                </Text>
              ))}
            </View>
          ) : null}

          {details.recovery_advice ? (
            <View style={styles.adviceItem}>
              <Text style={styles.adviceLabel}>{t('recovery', language)}</Text>
              <Text style={styles.adviceBody}>{details.recovery_advice}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '90%',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: radii.bubble,
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 6,
  },
  expertBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.optionBorder,
    borderBottomLeftRadius: 6,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.crop200,
    borderBottomLeftRadius: 6,
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: colors.systemBubbleBg,
    borderRadius: radii.bubble,
    paddingVertical: 8,
    paddingHorizontal: 14,
    maxWidth: '95%',
  },
  systemText: {
    color: colors.systemBubbleText,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  meta: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  userMeta: {
    color: 'rgba(255,255,255,0.8)',
  },
  lightMeta: {
    color: 'rgba(31,50,41,0.65)',
  },
  userText: {
    color: colors.white,
    fontSize: 14.5,
    lineHeight: 21,
  },
  lightText: {
    color: colors.textDark,
    fontSize: 14.5,
    lineHeight: 21,
  },
  adviceGrid: {
    marginTop: 12,
    gap: 8,
  },
  adviceItem: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.crop50,
    borderLeftWidth: 3,
    borderLeftColor: colors.crop500,
    gap: 3,
  },
  adviceLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.crop600,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  adviceBody: {
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.textCardBody,
  },
});
