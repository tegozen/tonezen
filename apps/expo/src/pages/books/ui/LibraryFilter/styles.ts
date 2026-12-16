import { useThemedStyles } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
    sheet: {
      padding: 24,
      paddingBottom: 40,
      gap: 12,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      backgroundColor: colors.surface,
    },
  });

export const useStyles = () => useThemedStyles(createStyles);
