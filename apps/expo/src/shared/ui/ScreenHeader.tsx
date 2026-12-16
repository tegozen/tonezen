import { useTheme, spacing, sizing } from '../theme';
import type { PropsWithChildren, ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

import { useUi } from './styles';
export function ScreenHeader({
  title,
  children,
  trailing,
}: PropsWithChildren<{ title: string; trailing?: ReactNode }>) {
  const ui = useUi();
  const { colors } = useTheme();
  const network = useNetInfo();
  return (
    <View
      style={{
        paddingHorizontal: spacing.md,
        paddingBottom: children ? spacing.sm : 0,
        borderBottomWidth: 1,
        borderColor: colors.border,
        gap: 8,
      }}
    >
      {network.isConnected === false ? (
        <Text style={ui.muted}>Нет сети · Сохранённая библиотека</Text>
      ) : null}
      <View
        style={{
          minHeight: sizing.touch,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Text style={[ui.heading, { fontSize: 18 }]}>{title}</Text>
        {trailing}
      </View>
      {children}
    </View>
  );
}
