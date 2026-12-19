/**
 * Design tokens matching Frontend/src/pages/Page.css & tailwind.config.js
 */

export const colors = {
  // Crop palette
  crop50: '#f3faf4',
  crop100: '#e3f2e6',
  crop200: '#c8e4ce',
  crop300: '#9ecfaa',
  crop400: '#6bb37c',
  crop500: '#45965c',
  crop600: '#357849',
  crop700: '#2c603c',
  crop800: '#264d32',
  crop900: '#20402a',

  // Backgrounds & surfaces
  pageGradStart: '#f3faf4',
  pageGradMid: '#e8f0ea',
  pageGradEnd: '#dfece1',
  cardBg: 'rgba(255, 255, 255, 0.94)',
  cardBorder: 'rgba(200, 228, 206, 0.85)',
  softSurfaceStart: '#f7faf6',
  softSurfaceEnd: '#f0f6f1',
  softBorder: '#dde7dc',
  optionStart: '#f8fcf9',
  optionEnd: '#eef6ef',
  optionBorder: '#d8e4db',
  chatWindowBg: '#f4f8f5',
  chatWindowBorder: '#e0ebe2',
  inputBg: '#f7faf7',
  inputBorder: '#d7e2d8',
  pillBg: '#eef6ef',

  // Text
  textPrimary: '#1a2e22',
  textHeading: '#264d32',
  textBody: '#1d2330',
  textDark: '#1f3229',
  textMuted: '#57696a',
  textSubtle: '#6b8578',
  textCardBody: '#3a4f42',

  // Status / Notices
  errorBg: '#ffe3e8',
  errorText: '#8a1f2c',
  errorStrong: '#c62828',
  errorBorder: '#f5b8c2',

  successBg: '#e5f3e8',
  successText: '#1d5e3b',
  successStrong: '#2e7d32',
  successBorder: '#b8dfc4',

  infoBg: '#e8f4fd',
  infoText: '#1a5276',
  infoBorder: '#b8d9f0',

  warningBg: '#fff8e1',
  warningText: '#f57f17',
  warningDark: '#856404',
  warningBorder: '#ffe082',

  systemBubbleBg: '#e8f4ec',
  systemBubbleText: '#3a5a44',
  white: '#ffffff',
} as const;

export const gradients = {
  page: [colors.pageGradStart, colors.pageGradMid, colors.pageGradEnd] as const,
  primaryButton: [colors.crop500, colors.crop600] as const,
  optionCard: [colors.optionStart, colors.optionEnd] as const,
  softCard: [colors.softSurfaceStart, colors.softSurfaceEnd] as const,
  confidenceFill: ['#66bb6a', '#2e7d32'] as const,
};

export const shadows = {
  card: {
    shadowColor: '#4f7165',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 6,
  },
  soft: {
    shadowColor: '#2c603c',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 3,
  },
  emergency: {
    shadowColor: '#8a1f2c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  floating: {
    shadowColor: '#f57f17',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
} as const;

export const radii = {
  card: 28,
  resultCard: 20,
  button: 16,
  input: 16,
  bubble: 18,
  pill: 999,
} as const;
