import { ActivityIndicator, Pressable, Text } from 'react-native';
import { colors } from '../config/theme';
import { ui } from './styles';
interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  loading?: boolean;
}
export function Button({ title, onPress, disabled, secondary, loading }: Props) {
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
        <ActivityIndicator size="small" color={secondary ? colors.teal : colors.background} />
      ) : null}
      <Text style={[ui.buttonText, secondary && ui.secondaryText]}>{title}</Text>
    </Pressable>
  );
}
