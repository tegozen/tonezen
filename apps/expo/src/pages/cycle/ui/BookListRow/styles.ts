import { StyleSheet } from 'react-native';
import { colors } from '@/shared/config';
export const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  cover: { width: 56, height: 72, borderRadius: 8, padding: 8, justifyContent: 'center' },
  check: { color: colors.teal, fontWeight: '700', position: 'absolute', right: 4, bottom: 4 },
});
