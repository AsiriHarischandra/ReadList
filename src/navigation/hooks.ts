import { useNavigation, useRoute } from '@react-navigation/native';
import type {
  AllRoutesParamList,
  AppNavigationProp,
  AuthNavigationProp,
  TypedRouteProp,
} from './types';

/**
 * Typed navigation hook for authenticated screens (HomeStack + Tabs + RootStack).
 */
export function useAppNavigation() {
  return useNavigation<AppNavigationProp>();
}

/**
 * Typed navigation hook for unauthenticated auth stack screens (Login / Register).
 */
export function useAuthNavigation() {
  return useNavigation<AuthNavigationProp>();
}

/**
 * Typed route hook usable on any screen in the app by route name.
 * Example: const { params } = useTypedRoute<'Details'>(); // params: { id: string }
 */
export function useTypedRoute<RouteName extends keyof AllRoutesParamList>() {
  return useRoute<TypedRouteProp<RouteName>>();
}
