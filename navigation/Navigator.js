import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import ConsentScreen from '../screens/ConsentScreen';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import InfoScreen from '../screens/InfoScreen';
import LanguageSelectScreen from '../screens/LanguageSelectScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../theme';

const Tab = createNativeBottomTabNavigator();
const Stack = createNativeStackNavigator();

const headerOptions = (scheme, colors) =>
  Platform.select({
    ios: {
      // iOS takes the status bar color from the screen, not from expo-status-bar.
      statusBarStyle: scheme === 'dark' ? 'light' : 'dark',
      headerTransparent: true,
      headerLargeTitleEnabled: true,
      headerShadowVisible: false,
      headerLargeTitleShadowVisible: false,
      headerLargeStyle: { backgroundColor: 'transparent' },
      // iOS 26 draws its own glass edge; earlier versions need a blur behind the title.
      headerBlurEffect: isLiquidGlassAvailable() ? undefined : 'systemChromeMaterial',
      headerTintColor: colors.accent,
      headerTitleStyle: { color: colors.text },
      headerLargeTitleStyle: { color: colors.text },
      headerBackButtonDisplayMode: 'minimal',
    },
    default: {
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      headerTintColor: colors.text,
      headerTitleStyle: { fontSize: 22, fontWeight: '600' },
    },
  });

// Each tab has its own stack so that it gets a native header.
const tabStack = (name, title, component) =>
  function TabStack() {
    const { scheme, colors } = useTheme();
    return (
      <Stack.Navigator screenOptions={headerOptions(scheme, colors)}>
        <Stack.Screen name={name} component={component} options={{ title }} />
      </Stack.Navigator>
    );
  };

const TranslateTab = tabStack('TranslateHome', 'BhashaSarthi', HomeScreen);
const HistoryTab = tabStack('HistoryHome', 'History', HistoryScreen);
const SettingsTab = tabStack('SettingsHome', 'Settings', SettingsScreen);

const TABS = [
  { name: 'Translate', component: TranslateTab, symbol: 'character.bubble', material: 'translate' },
  { name: 'History', component: HistoryTab, symbol: 'clock', material: 'history' },
  { name: 'Settings', component: SettingsTab, symbol: 'gearshape', material: 'cog' },
];

// Android tab icons must be images, so render them from the icon font.
function useAndroidTabIcons() {
  const [icons, setIcons] = useState({});

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    Promise.all(
      TABS.map(async ({ name, material }) => [
        name,
        await MaterialCommunityIcons.getImageSource(material, 24, '#000000'),
      ]),
    )
      .then((entries) => setIcons(Object.fromEntries(entries)))
      .catch((error) => console.warn('Could not load tab icons:', error.message));
  }, []);

  return icons;
}

function Tabs() {
  const { colors } = useTheme();
  const androidIcons = useAndroidTabIcons();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarMinimizeBehavior: 'onScrollDown',
        tabBarActiveIndicatorColor: colors.accentSoft,
        tabBarRippleColor: colors.ripple,
        tabBarLabelVisibilityMode: 'labeled',
        tabBarStyle: Platform.OS === 'android' ? { backgroundColor: colors.surface } : undefined,
      }}
    >
      {TABS.map(({ name, component, symbol }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarIcon: ({ focused }) =>
              Platform.OS === 'ios'
                ? { type: 'sfSymbol', name: focused ? `${symbol}.fill` : symbol }
                : androidIcons[name] && { type: 'image', source: androidIcons[name] },
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export default function Navigator() {
  const { scheme, colors } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={headerOptions(scheme, colors)}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="LanguageSelect"
          component={LanguageSelectScreen}
          options={{ presentation: 'modal', headerLargeTitleEnabled: false }}
        />
        <Stack.Screen
          name="Consent"
          component={ConsentScreen}
          options={{ title: 'Your data', presentation: 'modal', headerLargeTitleEnabled: false }}
        />
        <Stack.Screen name="Info" component={InfoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
