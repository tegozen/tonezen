import { Pressable, Switch as NativeSwitch, Text, View } from 'react-native';
import { opacity, radius, spacing, useTheme } from '../theme';
import { useUi } from './styles';

interface Props {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function Switch({ label, description, value, onValueChange, disabled = false }: Props) {
  const ui = useUi();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => ({
        minHeight: 64,
        paddingVertical: spacing.compact,
        paddingHorizontal: spacing.md,
        borderRadius: radius.control,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.elevated : colors.surface,
        flexDirection: 'row',
        gap: spacing.compact,
        alignItems: 'center',
        opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1,
      })}
    >
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text style={ui.text}>{label}</Text>
        {description ? <Text style={ui.muted}>{description}</Text> : null}
      </View>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: 64, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}
      >
        <NativeSwitch
          pointerEvents="none"
          accessible={false}
          value={value}
          trackColor={{ false: colors.elevated, true: colors.accent }}
          thumbColor={value ? colors.onAccent : colors.text}
          ios_backgroundColor={colors.elevated}
        />
      </View>
    </Pressable>
  );
}
