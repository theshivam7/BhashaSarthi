import { Appearance } from 'react-native';

export const applyAppearance = (value) =>
  Appearance.setColorScheme(value === 'system' ? 'unspecified' : value);
