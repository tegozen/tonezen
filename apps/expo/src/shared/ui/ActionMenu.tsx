import { useTheme } from '../theme';
import { ToastHost } from '../toast';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim }}>
          <ToastHost active={open} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Закрыть меню"
            onPress={() => setOpen(false)}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
          />
          <SafeAreaView
            edges={['bottom']}
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 16,
            }}
          >
            {actions.map((action) => (
              <Pressable
                key={action.title}
                accessibilityRole="button"
                disabled={action.disabled}
                onPress={() => {
                  setOpen(false);
                  action.onPress();
                }}
                style={({ pressed }) => ({
                  padding: 16,
                  opacity: action.disabled ? 0.4 : pressed ? 0.6 : 1,
                })}
              >
                <Text style={[ui.text, action.destructive && { color: colors.danger }]}>
                  {action.title}
                </Text>
              </Pressable>
            ))}
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}
