import { useThemedStyles, spacing } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    sheet: {
      padding: spacing.md,
      gap: 12,
      backgroundColor: colors.surface,
    },
    actions: { flexDirection: 'row', gap: 12 },
    action: { flex: 1 },
  });

export const useStyles = () => useThemedStyles(createStyles);
