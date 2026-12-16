import { radius, useThemedStyles } from '@/shared/theme';
import type { ThemeDefinition } from '@/shared/theme';
import { StyleSheet } from 'react-native';
const createStyles = ({ colors }: ThemeDefinition) =>
  StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end' },
    scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.sheet,
      borderTopRightRadius: radius.sheet,
      overflow: 'hidden',
    },
    grabber: {
      position: 'absolute',
      top: 4,
      left: 0,
      right: 0,
      alignItems: 'center',
      zIndex: 1,
    },
    handle: { width: 36, height: 4, borderRadius: 2 },
  });

export const useStyles = () => useThemedStyles(createStyles);
