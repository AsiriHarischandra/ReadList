import { type ComponentProps } from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTheme } from '@theme/ThemeProvider';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface IconProps {
  name: FeatherIconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 20, color }: IconProps) {
  const { colors } = useTheme();
  return <Feather name={name} size={size} color={color ?? colors.textPrimary} />;
}
