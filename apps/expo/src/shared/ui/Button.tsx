import { useTheme } from '../theme';
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useUi } from './styles';
interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  loading?: boolean;
}
export function Button({ title, onPress, disabled, secondary, loading }: Props) {
  const ui = useUi();
  const { colors } = useTheme();
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!blocked, busy: !!loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        secondary && ui.secondary,
        blocked && ui.disabled,
        pressed && ui.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={secondary ? colors.accent : colors.onAccent} />
      ) : null}
      <Text style={[ui.buttonText, secondary && ui.secondaryText]}>{title}</Text>
    </Pressable>
  );
}
