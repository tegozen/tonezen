import { useTheme } from '../theme';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useUi } from './styles';
export function Notice({ message }: { message: string }) {
  const ui = useUi();
  const { colors } = useTheme();
  return (
    <View style={ui.notice}>
      <Ionicons name="information-circle-outline" size={20} color={colors.accent} />
      <Text style={ui.noticeText}>{message}</Text>
    </View>
  );
}
