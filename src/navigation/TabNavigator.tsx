import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, ThemeToggleButton } from '@components/index';
import { FavouritesScreen } from '@features/favourites/screens/FavouritesScreen';
import { selectFavouritesCount } from '@features/favourites/store/favouritesSlice';
import { useAppSelector } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { spacing, typography, type ThemeColors } from '@theme/tokens';
import { HomeNavigator } from './HomeNavigator';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const staticStyles = StyleSheet.create({
  headerRightPadding: {
    paddingRight: spacing.xs,
  },
});

const createStyles = (colors: ThemeColors) => ({
  headerTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    minHeight: 60,
    paddingBottom: spacing.xs,
    paddingTop: spacing.xxs,
  },
  tabBarLabel: {
    ...typography.caption,
  },
  badge: {
    backgroundColor: colors.favourite,
    color: colors.textOnAccent,
  },
});

function renderHomeTabIcon({ color, size }: { color: string; size: number }) {
  return <Icon name="book-open" size={size} color={color} />;
}

function renderFavouritesTabIcon({ color, size }: { color: string; size: number }) {
  return <Icon name="heart" size={size} color={color} />;
}

function renderFavouritesHeaderRight() {
  return (
    <View style={staticStyles.headerRightPadding}>
      <ThemeToggleButton testID="favourites-theme-toggle" />
    </View>
  );
}

export function TabNavigator() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const favouritesCount = useAppSelector(selectFavouritesCount);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: styles.headerTitle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: renderHomeTabIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          tabBarLabel: 'Favourites',
          tabBarIcon: renderFavouritesTabIcon,
          headerRight: renderFavouritesHeaderRight,
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: styles.badge,
        }}
      />
    </Tab.Navigator>
  );
}
