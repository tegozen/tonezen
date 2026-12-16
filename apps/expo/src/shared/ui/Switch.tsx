import { Switch as NativeSwitch, Text, View } from 'react-native';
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
    <View
      style={{
        minHeight: 56,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.control,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        gap: spacing.compact,
        alignItems: 'center',
        opacity: disabled ? opacity.disabled : 1,
      }}
    >
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text style={ui.text}>{label}</Text>
        {description ? <Text style={ui.muted}>{description}</Text> : null}
      </View>
      <NativeSwitch
        accessibilityLabel={label}
        accessibilityRole="switch"
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
        trackColor={{ false: colors.elevated, true: colors.accent }}
        thumbColor={value ? colors.onAccent : colors.text}
        ios_backgroundColor={colors.elevated}
      />
    </View>
  );
}
