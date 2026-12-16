import { useThemedStyles } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createRowStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'center',
      paddingVertical: 12,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    cover: { width: 56, height: 72, borderRadius: 8, padding: 8, justifyContent: 'center' },
    check: { color: colors.accent, fontWeight: '700', position: 'absolute', right: 4, bottom: 4 },
  });

export const useRowStyles = () => useThemedStyles(createRowStyles);
