import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingView } from '@components/index';
import {
  restoreSession,
  selectIsAuthenticated,
  selectIsHydrating,
} from '@features/auth/store/authSlice';
import { hydrateFavourites } from '@features/favourites/store/favouritesSlice';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import type { ThemeColors } from '@theme/tokens';
import { AuthNavigator } from './AuthNavigator';
import { TabNavigator } from './TabNavigator';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const createStyles = (colors: ThemeColors) => ({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isDark, colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isHydrating = useAppSelector(selectIsHydrating);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = isDark ? NavigationDarkTheme : NavigationDefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.favourite,
      },
    };
  }, [colors, isDark]);

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  if (isHydrating) {
    return (
      <View style={styles.splash}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <LoadingView message="Restoring your session..." />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {isAuthenticated ? (
            <RootStack.Screen name="Main" component={TabNavigator} />
          ) : (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </>
  );
}
