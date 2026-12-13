import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  // Brand
  primary: string;
  primaryPressed: string;
  primarySubtle: string;
  accent: string;
  accentSubtle: string;

  // Surfaces
  background: string;
  surface: string;
  surfaceMuted: string;

  // Text (WCAG AA compliant contrast)
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textOnAccent: string;

  // Borders & Dividers
  border: string;
  borderFocused: string;

  // Semantic
  error: string;
  errorPressed: string;
  errorSubtle: string;
  success: string;
  favourite: string;
  disabledBackground: string;
  disabledText: string;
}

export const lightColors: ThemeColors = {
  // Brand
  primary: '#1E4D4B',
  primaryPressed: '#153836',
  primarySubtle: '#E6F0EF',
  accent: '#C96A2B',
  accentSubtle: '#FDF1E8',

  // Surfaces
  background: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceMuted: '#EFECE6',

  // Text (WCAG AA compliant contrast on background/surface)
  textPrimary: '#171923',
  textSecondary: '#4A505E',
  textMuted: '#686E7E',
  textInverse: '#FFFFFF',
  textOnAccent: '#FFFFFF',

  // Borders & Dividers
  border: '#DDD8CD',
  borderFocused: '#1E4D4B',

  // Semantic
  error: '#C53030',
  errorPressed: '#9B2C2C',
  errorSubtle: '#FFF5F5',
  success: '#2F855A',
  favourite: '#D64545',
  disabledBackground: '#E2DFD9',
  disabledText: '#8C919E',
};

export const darkColors: ThemeColors = {
  // Brand
  primary: '#4FD1C5',
  primaryPressed: '#38B2AC',
  primarySubtle: '#183335',
  accent: '#E89255',
  accentSubtle: '#332216',

  // Surfaces
  background: '#11141A',
  surface: '#1A1F28',
  surfaceMuted: '#242A36',

  // Text (WCAG AA compliant contrast on dark surfaces)
  textPrimary: '#F4F2ED',
  textSecondary: '#B8BFCC',
  textMuted: '#8E97A8',
  textInverse: '#11141A',
  textOnAccent: '#FFFFFF',

  // Borders & Dividers
  border: '#2E3544',
  borderFocused: '#4FD1C5',

  // Semantic
  error: '#E05252',
  errorPressed: '#C53B3B',
  errorSubtle: '#2D1B1E',
  success: '#48BB78',
  favourite: '#E05252',
  disabledBackground: '#262C38',
  disabledText: '#6E7687',
};

/** Default light palette exported as `colors` for static/fallback references */
export const colors: ThemeColors = lightColors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  full: 9999,
} as const;

export const typography = {
  h1: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  button: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
} as const satisfies Record<string, TextStyle>;

export const shadows: Record<'card' | 'elevated', ViewStyle> = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
  elevated: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),
};

export const layout = {
  minTouchTarget: 44,
  buttonMinHeight: 48,
  inputMinHeight: 48,
  maxContentWidth: 600,
  tabletBreakpoint: 768,
  hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
} as const;

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  shadows: typeof shadows;
  layout: typeof layout;
}

export const lightTheme: Theme = {
  mode: 'light',
  colors: lightColors,
  spacing,
  radii,
  typography,
  shadows,
  layout,
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: darkColors,
  spacing,
  radii,
  typography,
  shadows,
  layout,
};

export function getTheme(mode: ThemeMode): Theme {
  return mode === 'dark' ? darkTheme : lightTheme;
}

export const theme = lightTheme;
