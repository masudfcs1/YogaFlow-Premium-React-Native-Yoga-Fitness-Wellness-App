export const Palette = {
  // Primary Wellness Greens (matched directly to the Yoga Slim reference)
  forest950: '#0F2A1E',
  forest900: '#163B2A',
  forest800: '#1E4631',
  forest700: '#285A40',
  sage700: '#4F6C3E',
  sage600: '#5E7C4B',
  sage500: '#6F8E59',
  sage400: '#8CA677',
  sage300: '#B5C8A3',
  sage200: '#D4E3C2',
  sage150: '#DDE8CE',
  sage100: '#EBF1E2',
  sage50: '#F4F7F0',

  // Neutrals & Warm Cream Surfaces
  white: '#FFFFFF',
  canvas: '#F6F7F4',
  canvasWarm: '#F3F2EC',
  creamCard: '#F2EDE4',
  creamBorder: '#E7E1D6',
  cardTint: '#F0F2EC',
  borderSubtle: '#E5E8E0',
  borderStrong: '#D3D9CC',

  // Text
  ink900: '#15201A',
  ink800: '#213028',
  ink600: '#526058',
  ink500: '#6B7770',
  ink400: '#8E9992',
  ink300: '#B2BBB5',

  // Accents
  amber500: '#F28B30',
  amber100: '#FCEAD8',
  coral500: '#D96459',
  coral100: '#F9E3E0',
  teal500: '#3D8C85',
  teal100: '#DDEEEC',
  indigo500: '#5B6EA6',
  indigo100: '#E3E7F4',
  gold500: '#C99B3B',
  gold100: '#F7EED8',

  // Dark Mode Surfaces
  darkCanvas: '#0E1511',
  darkSurface: '#151E19',
  darkElevated: '#1C2720',
  darkCardAlt: '#212F26',
  darkBorder: '#2A3A30',
  darkSageTint: '#253629',
  darkText: '#F0F4EE',
  darkTextMuted: '#A7B5AB',
  darkTextSubtle: '#7A897E',
} as const;

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const Typography = {
  display: { fontSize: 34, lineHeight: 40, letterSpacing: -0.8, fontFamily: FontFamily.bold },
  h1: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6, fontFamily: FontFamily.bold },
  h2: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4, fontFamily: FontFamily.bold },
  h3: { fontSize: 18, lineHeight: 24, letterSpacing: -0.2, fontFamily: FontFamily.semiBold },
  title: { fontSize: 16, lineHeight: 22, letterSpacing: -0.1, fontFamily: FontFamily.semiBold },
  body: { fontSize: 14, lineHeight: 20, letterSpacing: 0, fontFamily: FontFamily.regular },
  bodyMedium: { fontSize: 14, lineHeight: 20, letterSpacing: 0, fontFamily: FontFamily.medium },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.1, fontFamily: FontFamily.medium },
  micro: { fontSize: 11, lineHeight: 14, letterSpacing: 0.4, fontFamily: FontFamily.semiBold },
} as const;

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  screenH: 20,
  tabBarClearance: 108,
} as const;

export const Radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

export const Motion = {
  fast: 160,
  normal: 260,
  slow: 420,
  breathIn: 4000,
  breathOut: 4000,
  springGentle: { damping: 18, stiffness: 180, mass: 0.9 },
  springSnappy: { damping: 20, stiffness: 280, mass: 0.8 },
  springPill: { damping: 22, stiffness: 260, mass: 0.7 },
} as const;

export const Shadows = {
  soft: {
    shadowColor: '#163B2A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },
  card: {
    shadowColor: '#163B2A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.045,
    shadowRadius: 12,
    elevation: 2,
  },
  floating: {
    shadowColor: '#0F2A1E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;
