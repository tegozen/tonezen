import { StyleSheet } from 'react-native';
import { colors } from '@/shared/config';
export const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000099' },
  sheet: {
    padding: 24,
    paddingBottom: 40,
    gap: 12,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.raised,
  },
});
