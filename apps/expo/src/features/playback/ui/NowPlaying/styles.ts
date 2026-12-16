import { useThemedStyles, spacing } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end' },
    scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    sheet: {
      backgroundColor: colors.surface,
      padding: spacing.md,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      gap: 12,
      height: '92%',
      maxHeight: '94%',
    },
    cover: {
      width: 168,
      height: 168,
      borderRadius: 24,
      backgroundColor: colors.canvas,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },
    initial: { fontSize: 64, fontWeight: '700', color: colors.accent },
  });

export const useStyles = () => useThemedStyles(createStyles);
