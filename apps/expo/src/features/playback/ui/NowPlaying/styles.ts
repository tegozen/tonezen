import { StyleSheet } from 'react-native';
import { colors } from '@/shared/config';
export const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000099' },
  sheet: {
    backgroundColor: colors.raised,
    padding: 20,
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
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  initial: { fontSize: 64, fontWeight: '700', color: colors.teal },
});
