import { useThemedStyles, radius, spacing, typography, sizing, opacity } from '../theme';
import type { ThemeDefinition } from '../theme';
import { StyleSheet } from 'react-native';
const createFieldStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    group: { gap: spacing.xs },
    surface: {
      minHeight: sizing.field,
      borderWidth: 1,
      borderRadius: radius.control,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
    },
    focused: { borderColor: colors.accent },
    invalid: { borderColor: colors.danger },
    disabled: { opacity: opacity.disabled },
    label: { position: 'absolute', left: spacing.md, right: spacing.md },
    content: { flex: 1, minWidth: 0, justifyContent: 'center' },
    input: {
      minHeight: sizing.field,
      paddingHorizontal: spacing.md,
      paddingTop: 19,
      paddingBottom: 3,
      ...typography.input,
      lineHeight: 20,
      color: colors.text,
    },
    multiline: { minHeight: sizing.multiline, textAlignVertical: 'top' },
    accessory: {
      minWidth: sizing.touch,
      minHeight: sizing.touch,
      alignItems: 'center',
      justifyContent: 'center',
    },
    message: { marginHorizontal: spacing.md, ...typography.caption, color: colors.muted },
    error: { color: colors.danger },
  });

export const useFieldStyles = () => useThemedStyles(createFieldStyles);
