import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type {
  CompositeNavigationProp,
  NavigatorScreenParams,
  RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Login: { registeredUsername?: string; registrationSuccess?: boolean } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeList: undefined;
  /** Pass only the work ID so Details stays deep-linkable and fetches fresh/cached data by ID */
  Details: { id: string };
};

export type TabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<TabParamList>;
};

export type AllRoutesParamList = RootStackParamList &
  AuthStackParamList &
  TabParamList &
  HomeStackParamList;

export type AuthNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export type HomeNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList>,
  BottomTabNavigationProp<TabParamList>
>;

export type AppNavigationProp = CompositeNavigationProp<
  HomeNavigationProp,
  NativeStackNavigationProp<RootStackParamList>
>;

export type TypedRouteProp<RouteName extends keyof AllRoutesParamList> = RouteProp<
  AllRoutesParamList,
  RouteName
>;

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
