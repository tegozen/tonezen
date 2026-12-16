import { useState, type ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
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
  icon?: ComponentProps<typeof Ionicons>['name'];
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
              {actions.map((action) => {
                const inactive = !!action.disabled;
                const tint = inactive
                  ? colors.muted
                  : action.destructive
                    ? colors.danger
                    : colors.accent;
                return (
                  <Pressable
                    key={action.title}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: inactive }}
                    disabled={inactive}
                    onPress={() => {
                      setOpen(false);
                      action.onPress();
                    }}
                    style={({ pressed }) => ({
                      minHeight: 64,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.compact,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm,
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      backgroundColor: pressed ? colors.elevated : colors.surface,
                    })}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: radius.sm,
                        backgroundColor: colors.elevated,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Ionicons
                        name={
                          action.icon ??
                          (inactive ? 'checkmark-circle-outline' : 'ellipsis-horizontal')
                        }
                        color={tint}
                        size={20}
                      />
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[
                        ui.text,
                        {
                          flex: 1,
                          color: inactive ? colors.muted : colors.text,
                          fontWeight: '500',
                        },
                      ]}
                    >
                      {action.title}
                    </Text>
                    {!inactive ? (
                      <Ionicons name="chevron-forward" size={17} color={colors.muted} />
                    ) : null}
                  </Pressable>
                );
              })}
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
