import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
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
import { useAppState } from '../context/AppStateContext';
import { getErrorMessage, getPredictionHistory } from '../services/api';
import { colors, gradients, radii } from '../theme/theme';
import { t } from '../utils/i18n';
import type {
  ExpertTabParamList,
  FarmerTabParamList,
  PredictionReportItem,
  RootStackParamList,
} from '../types/models';

type Props = CompositeScreenProps<
  BottomTabScreenProps<FarmerTabParamList & ExpertTabParamList, 'Report'>,
  NativeStackScreenProps<RootStackParamList>
>;

function confidenceBadgeColors(confidence: number): { bg: string; text: string } {
  if (confidence >= 80) {
    return { bg: colors.successBg, text: colors.successStrong };
  }
  if (confidence >= 50) {
    return { bg: colors.warningBg, text: colors.warningText };
  }
  return { bg: colors.errorBg, text: colors.errorStrong };
}

function formatDate(value: string): string {
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return String(value || '');
  }
}

export default function ReportScreen({ navigation }: Props) {
  const { authenticated, role, language, logout } = useAppState();
  const [reports, setReports] = useState<PredictionReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getPredictionHistory();
      setReports(data);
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
      return;
    }
    loadReports();
  }, [authenticated, loadReports, navigation]);

  const handleLogout = async () => {
    await logout();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Splash' }] })
    );
  };

  return (
    <PageShell scrollable={false} withTabs cardStyle={styles.cardFlex}>
      <MobileHeader
        eyebrow={t('predictionReports', language)}
        title={t('latestReports', language)}
        subtitle={`${t('role', language)}: ${
          role === 'expert' ? t('expert', language) : t('farmer', language)
        } · ${t('language', language)}: ${language}`}
        onRefresh={loadReports}
        refreshing={loading}
        onLogout={handleLogout}
      />

      {loading && reports.length === 0 ? (
        <LoadingSpinner label={t('loadingReports', language)} />
      ) : null}

      {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

      <FlatList<PredictionReportItem>
        data={reports}
        keyExtractor={(item: PredictionReportItem) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadReports}
            tintColor={colors.crop500}
            colors={[colors.crop500]}
          />
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="leaf" size={36} color={colors.crop200} />
              <Text style={styles.emptyText}>{t('noReports', language)}</Text>
            </View>
          ) : null
        }
        renderItem={({ item }: { item: PredictionReportItem }) => {
          const badge = confidenceBadgeColors(item.confidence);
          const filename = String(item.image_name || '').split(/[/\\]/).pop();

          return (
            <LinearGradient colors={gradients.softCard} style={styles.reportCard}>
              <Text style={styles.diseaseTitle}>{item.predicted_disease}</Text>
              <Text style={styles.fileName}>{filename}</Text>

              <View style={styles.metaRow}>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>
                    {Number(item.confidence).toFixed(1)}% {t('confidenceLabel', language)}
                  </Text>
                </View>

                <View style={[styles.badge, { backgroundColor: colors.successBg }]}>
                  <FontAwesome5 name="clock" size={11} color={colors.crop600} />
                  <Text style={[styles.badgeText, { color: colors.crop600 }]}>
                    {formatDate(item.created_at)}
                  </Text>
                </View>
              </View>

              <ConfidenceBar value={item.confidence} style={styles.barSpacing} />
            </LinearGradient>
          );
        }}
      />
    </PageShell>
  );
}

const styles = StyleSheet.create({
  cardFlex: {
    flex: 1,
  },
  listContent: {
    gap: 14,
    paddingTop: 6,
    paddingBottom: 12,
    flexGrow: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    color: colors.textSubtle,
    fontSize: 14.5,
    textAlign: 'center',
    lineHeight: 21,
  },
  reportCard: {
    borderWidth: 1,
    borderColor: colors.softBorder,
    borderRadius: radii.resultCard,
    padding: 18,
  },
  diseaseTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    color: colors.textHeading,
    marginBottom: 4,
  },
  fileName: {
    fontSize: 13.5,
    color: colors.textCardBody,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  barSpacing: {
    marginTop: 14,
  },
});
