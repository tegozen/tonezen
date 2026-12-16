import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, sizing, useTheme } from '@/shared/theme';

interface Props {
  title: string;
  canGoBack: boolean;
  trailing?: ReactNode;
}

export function StackHeader({ title, canGoBack, trailing }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingTop: insets.top,
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
        backgroundColor: colors.canvas,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View style={{ minHeight: sizing.touch, flexDirection: 'row', alignItems: 'center' }}>
        {canGoBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Назад"
            onPress={() => router.back()}
            style={{
              width: sizing.touch,
              height: sizing.touch,
              justifyContent: 'center',
              marginLeft: -spacing.compact,
            }}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        ) : null}
        <Text
          numberOfLines={1}
          style={{ color: colors.text, fontSize: 18, fontWeight: '600', flex: 1 }}
        >
          {title}
        </Text>
        {trailing}
      </View>
    </View>
  );
}
