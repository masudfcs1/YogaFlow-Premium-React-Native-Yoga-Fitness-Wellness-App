import { Palette } from './tokens';

export interface AppTheme {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    backgroundAlt: string;
    surface: string;
    surfaceMuted: string;
    surfaceWarm: string;
    surfaceLime: string;
    surfaceForest: string;
    surfaceForestDeep: string;
    border: string;
    borderStrong: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    textOnForest: string;
    textOnLime: string;
    primary: string;
    primaryDark: string;
    primarySoft: string;
    accent: string;
    accentAmber: string;
    accentAmberSoft: string;
    danger: string;
    dangerSoft: string;
    info: string;
    infoSoft: string;
    gold: string;
    goldSoft: string;
    tabBarBg: string;
    tabActiveBg: string;
    tabActiveIcon: string;
    tabInactiveIcon: string;
    ringTrack: string;
    blobLight: string;
    blobAccent: string;
    skeleton: string;
    skeletonHighlight: string;
    overlay: string;
  };
}

export const LightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: Palette.canvas,
    backgroundAlt: Palette.sage50,
    surface: Palette.white,
    surfaceMuted: Palette.cardTint,
    surfaceWarm: Palette.creamCard,
    surfaceLime: Palette.sage200,
    surfaceForest: Palette.forest900,
    surfaceForestDeep: Palette.forest950,
    border: Palette.borderSubtle,
    borderStrong: Palette.borderStrong,
    text: Palette.ink900,
    textSecondary: Palette.ink600,
    textMuted: Palette.ink500,
    textOnForest: Palette.white,
    textOnLime: Palette.forest950,
    primary: Palette.sage600,
    primaryDark: Palette.forest900,
    primarySoft: Palette.sage100,
    accent: Palette.sage500,
    accentAmber: Palette.amber500,
    accentAmberSoft: Palette.amber100,
    danger: Palette.coral500,
    dangerSoft: Palette.coral100,
    info: Palette.teal500,
    infoSoft: Palette.teal100,
    gold: Palette.gold500,
    goldSoft: Palette.gold100,
    tabBarBg: 'rgba(255,255,255,0.96)',
    tabActiveBg: Palette.sage600,
    tabActiveIcon: Palette.white,
    tabInactiveIcon: Palette.ink400,
    ringTrack: Palette.sage100,
    blobLight: Palette.sage150,
    blobAccent: '#C7DAB2',
    skeleton: '#E8ECE3',
    skeletonHighlight: '#F3F6EF',
    overlay: 'rgba(15, 42, 30, 0.48)',
  },
};

export const DarkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: Palette.darkCanvas,
    backgroundAlt: Palette.darkSurface,
    surface: Palette.darkSurface,
    surfaceMuted: Palette.darkElevated,
    surfaceWarm: '#24231D',
    surfaceLime: '#2B3E28',
    surfaceForest: '#1E4631',
    surfaceForestDeep: '#0D1F16',
    border: Palette.darkBorder,
    borderStrong: '#384B3F',
    text: Palette.darkText,
    textSecondary: Palette.darkTextMuted,
    textMuted: Palette.darkTextSubtle,
    textOnForest: '#F5F9F3',
    textOnLime: '#E7F2DE',
    primary: '#7FA368',
    primaryDark: '#9EC088',
    primarySoft: Palette.darkSageTint,
    accent: '#91B479',
    accentAmber: '#F59F52',
    accentAmberSoft: '#35271A',
    danger: '#E37C72',
    dangerSoft: '#351F1E',
    info: '#5BB0A8',
    infoSoft: '#192F2D',
    gold: '#DBB054',
    goldSoft: '#332B18',
    tabBarBg: 'rgba(21,30,25,0.96)',
    tabActiveBg: '#6F8E59',
    tabActiveIcon: '#FFFFFF',
    tabInactiveIcon: '#6E7D73',
    ringTrack: '#253629',
    blobLight: '#1E2D23',
    blobAccent: '#2A3F30',
    skeleton: '#1E2A23',
    skeletonHighlight: '#293930',
    overlay: 'rgba(4, 10, 7, 0.68)',
  },
};
