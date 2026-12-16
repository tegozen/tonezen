import { Alert } from 'react-native';
import type { PlaybackDecisions } from './actions';
export function confirm(title: string, message: string): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(
      title,
      message,
      [
        { text: 'Отмена', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Продолжить', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    ),
  );
}
export const playbackDecisions: PlaybackDecisions = {
  confirm,
  conflict: (head) =>
    new Promise((resolve) =>
      Alert.alert(
        'Выберите прогресс',
        'На устройстве: ' +
          Math.floor(head.positionMs / 60000) +
          ' мин. В облаке: ' +
          Math.floor((head.server?.position_ms ?? 0) / 60000) +
          ' мин.',
        [
          { text: 'Отмена', style: 'cancel', onPress: () => resolve(undefined) },
          { text: 'На устройстве', onPress: () => resolve('device') },
          { text: 'В облаке', onPress: () => resolve('cloud') },
        ],
        { cancelable: true, onDismiss: () => resolve(undefined) },
      ),
    ),
};
