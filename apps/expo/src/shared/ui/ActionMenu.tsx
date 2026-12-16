import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, useTheme } from '../theme';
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
        <FloatingSheet variant="actions" onClose={() => setOpen(false)}>
          <View style={{ gap: spacing.sm }}>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.control,
                overflow: 'hidden',
              }}
            >
              <Text style={[ui.muted, { textAlign: 'center', padding: spacing.md, fontSize: 13 }]}>
                {label}
              </Text>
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
                    minHeight: 56,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.compact,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                    opacity: action.disabled ? 0.4 : pressed ? 0.6 : 1,
                  })}
                >
                  <Text
                    style={[
                      ui.text,
                      { textAlign: 'center' },
                      action.destructive && { color: colors.danger },
                    ]}
                  >
                    {action.title}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(false)}
              style={({ pressed }) => ({
                minHeight: 56,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.surface,
                borderRadius: radius.control,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={[ui.text, { fontWeight: '600' }]}>Отмена</Text>
            </Pressable>
          </View>
        </FloatingSheet>
        <ToastHost active={open} />
      </Modal>
    </>
  );
}
