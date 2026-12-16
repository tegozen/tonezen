import { radius, spacing, useThemedStyles } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sheet,
      overflow: 'hidden',
      marginBottom: spacing.sm,
    },
    progress: { height: 3, backgroundColor: colors.accent },
    row: {
      minHeight: 68,
      paddingHorizontal: 12,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    info: {
      flex: 1,
      minWidth: 0,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: { color: colors.text, fontSize: 14, fontWeight: '600' },
    meta: { color: colors.muted, fontSize: 12 },
    error: { color: colors.danger, padding: 12, backgroundColor: colors.surface },
  });

export const useStyles = () => useThemedStyles(createStyles);
