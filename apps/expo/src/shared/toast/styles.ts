import { StyleSheet } from 'react-native';
import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { ToastTone } from './manager';
export const tones = {
  success: { background: '#e7f5e9', border: '#cee5d2', color: '#4c7b53' },
  info: { background: '#e8f1ff', border: '#cedff5', color: '#2465b0' },
  warning: { background: '#fff4d6', border: '#eadbad', color: '#8a5b00' },
  error: { background: '#fde5e7', border: '#edcbd0', color: '#c62828' },
};
export const icons: Record<ToastTone, ComponentProps<typeof Ionicons>['name']> = {
  success: 'checkmark-circle-outline',
  info: 'information-circle-outline',
  warning: 'warning-outline',
  error: 'alert-circle-outline',
};
export const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 99,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    width: '100%',
    maxWidth: 440,
    minHeight: 64,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  text: { flex: 1, fontSize: 14, lineHeight: 20 },
});
