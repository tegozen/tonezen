import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../config/theme';
export const fieldStyles = StyleSheet.create({
  group: { gap: spacing.xs },
  surface: {
    minHeight: 60,
    borderWidth: 1,
    borderRadius: radius.control,
    borderColor: colors.border,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
  },
  focused: { borderColor: colors.teal },
  invalid: { borderColor: colors.error },
  disabled: { opacity: 0.45 },
  label: { position: 'absolute', left: spacing.md, right: spacing.md },
  content: { flex: 1, minWidth: 0, justifyContent: 'center' },
  input: {
    minHeight: 60,
    paddingHorizontal: spacing.md,
    paddingTop: 26,
    paddingBottom: 8,
    fontSize: 16,
    lineHeight: 24,
    color: colors.primary,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
  accessory: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  message: { marginHorizontal: spacing.md, fontSize: 12, lineHeight: 18, color: colors.secondary },
  error: { color: colors.error },
});
