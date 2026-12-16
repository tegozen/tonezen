import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { spacing, useTheme } from '../theme';
import { ToastHost } from '../toast';
import { FloatingSheet } from './FloatingSheet';
import { IconButton } from './IconButton';
import { useUi } from './styles';

export interface MenuAction {
  title: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export function ActionMenu({
  actions,
  label = 'Действия',
}: {
  actions: MenuAction[];
  label?: string;
}) {
  const ui = useUi();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton icon="ellipsis-vertical" label={label} onPress={() => setOpen(true)} />
      <Modal
        visible={open}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="none"
        onRequestClose={() => setOpen(false)}
      >
        <FloatingSheet onClose={() => setOpen(false)}>
          <View style={{ padding: spacing.md, gap: spacing.xs }}>
            {actions.map((action) => (
              <Pressable
                key={action.title}
                accessibilityRole="button"
                accessibilityState={{ disabled: !!action.disabled }}
                disabled={action.disabled}
                onPress={() => {
                  setOpen(false);
                  action.onPress();
                }}
                style={({ pressed }) => ({
                  minHeight: 48,
                  justifyContent: 'center',
                  paddingHorizontal: spacing.compact,
                  opacity: action.disabled ? 0.4 : pressed ? 0.6 : 1,
                })}
              >
                <Text style={[ui.text, action.destructive && { color: colors.danger }]}>
                  {action.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </FloatingSheet>
        <ToastHost active={open} />
      </Modal>
    </>
  );
}
