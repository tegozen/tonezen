import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../config/theme';
import { ui } from './styles';
export function Notice({ message }: { message: string }) {
  return (
    <View style={ui.notice}>
      <Ionicons name="information-circle-outline" size={20} color={colors.teal} />
      <Text style={ui.noticeText}>{message}</Text>
    </View>
  );
}
