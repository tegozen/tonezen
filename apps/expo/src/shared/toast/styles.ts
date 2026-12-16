import { spacing, radius, typography, sizing, layers } from '../theme';
import { StyleSheet } from 'react-native';
import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { ToastTone } from './manager';
export const icons: Record<ToastTone, ComponentProps<typeof Ionicons>['name']> = {
  success: 'checkmark-circle-outline',
  info: 'information-circle-outline',
  warning: 'warning-outline',
  error: 'alert-circle-outline',
};
export const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
    zIndex: layers.toast,
    elevation: 99,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
    maxWidth: sizing.toastMax,
    minHeight: 64,
    borderRadius: radius.card,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  text: { flex: 1, ...typography.body },
});
