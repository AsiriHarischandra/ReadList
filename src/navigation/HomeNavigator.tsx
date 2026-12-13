import { Pressable, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Icon, ThemeToggleButton } from '@components/index';
import { logout, selectAuthUser } from '@features/auth/store/authSlice';
import { BookDetailsScreen } from '@features/books/screens/BookDetailsScreen';
import { HomeScreen } from '@features/books/screens/HomeScreen';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const createStyles = (colors: ThemeColors) => ({
  headerTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.xxs,
  },
  logoutButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: radii.full,
  },
  logoutButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
});

function HomeHeaderActions() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.headerActions}>
      <ThemeToggleButton testID="home-theme-toggle" />
      <Pressable
        onPress={() => dispatch(logout())}
        hitSlop={layout.hitSlop}
        accessibilityRole="button"
        accessibilityLabel="Sign out"
        testID="header-logout-button"
        style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutButtonPressed]}
      >
        <Icon name="log-out" size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

function renderHomeHeaderActions() {
  return <HomeHeaderActions />;
}

export function HomeNavigator() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const user = useAppSelector(selectAuthUser);
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Reader';

  return (
    <Stack.Navigator
      initialRouteName="HomeList"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: styles.headerTitle,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{
          title: `Hi, ${displayName}`,
          headerRight: renderHomeHeaderActions,
        }}
      />
      <Stack.Screen
        name="Details"
        component={BookDetailsScreen}
        options={{
          title: 'Book Details',
          headerBackTitle: 'Back',
        }}
      />
    </Stack.Navigator>
  );
}
