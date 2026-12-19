import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors, gradients, radii, shadows } from '../theme/theme';

interface PageShellProps {
  children: ReactNode;
  scrollable?: boolean;
  centered?: boolean;
  withTabs?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  cardStyle?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  footerOverlay?: ReactNode;
}

export default function PageShell({
  children,
  scrollable = true,
  centered = false,
  withTabs = false,
  refreshControl,
  cardStyle,
  contentContainerStyle,
  footerOverlay,
}: PageShellProps) {
  const edges: Edge[] = withTabs
    ? ['top', 'left', 'right']
    : ['top', 'bottom', 'left', 'right'];

  const inner = <View style={[styles.card, shadows.card, cardStyle]}>{children}</View>;

  return (
    <LinearGradient colors={gradients.page} style={styles.root}>
      <View pointerEvents="none" style={styles.glowTopLeft} />
      <View pointerEvents="none" style={styles.glowTopRight} />

      <SafeAreaView style={styles.safeArea} edges={edges}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {scrollable ? (
            <ScrollView
              contentContainerStyle={[
                styles.scrollContent,
                centered && styles.centeredContent,
                contentContainerStyle,
              ]}
              refreshControl={refreshControl}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {inner}
            </ScrollView>
          ) : (
            <View
              style={[
                styles.scrollContent,
                centered && styles.centeredContent,
                styles.flex,
                contentContainerStyle,
              ]}
            >
              {inner}
            </View>
          )}
        </KeyboardAvoidingView>
        {footerOverlay}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  glowTopLeft: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(102, 187, 106, 0.16)',
  },
  glowTopRight: {
    position: 'absolute',
    top: -40,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 193, 7, 0.11)',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 24,
  },
  centeredContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.card,
    padding: 20,
  },
});
