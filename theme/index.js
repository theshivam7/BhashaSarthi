import { Platform, useColorScheme } from 'react-native';
import { palettes } from './palettes';

export function useTheme() {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  return { scheme, colors: palettes[scheme] };
}

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

export const radius = Platform.select({
  ios: { small: 14, medium: 20, large: 28, full: 999 },
  default: { small: 12, medium: 20, large: 28, full: 999 },
});

export const type = {
  input: { fontSize: 22, lineHeight: 32, fontWeight: '400' },
  output: { fontSize: 24, lineHeight: 36, fontWeight: '500' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
};

export const MIN_TOUCH = Platform.OS === 'ios' ? 44 : 48;
export const CONTENT_WIDTH = 640;
