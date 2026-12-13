import { useState } from 'react';
import { Image, View } from 'react-native';
import { Icon } from '@components/index';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { radii, type ThemeColors } from '@theme/tokens';

export interface BookCoverProps {
  uri: string | null;
  size?: 'list' | 'detail';
  accessibilityLabel?: string;
}

const createStyles = (colors: ThemeColors) => ({
  listSize: {
    width: 68,
    height: 100,
    borderRadius: radii.sm,
  },
  detailSize: {
    width: 140,
    height: 210,
    borderRadius: radii.md,
  },
  image: {
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
});

export function BookCover({ uri, size = 'list', accessibilityLabel }: BookCoverProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const failed = Boolean(uri && failedUri === uri);

  const containerStyle = size === 'detail' ? styles.detailSize : styles.listSize;
  const iconSize = size === 'detail' ? 40 : 24;

  if (!uri || failed) {
    return (
      <View
        style={[styles.placeholder, containerStyle]}
        accessibilityLabel={accessibilityLabel ?? 'No book cover available'}
        testID="book-cover-placeholder"
      >
        <Icon name="book" size={iconSize} color={colors.textMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.image, containerStyle]}
      resizeMode="cover"
      onError={() => setFailedUri(uri)}
      accessibilityLabel={accessibilityLabel}
      testID="book-cover-image"
    />
  );
}
