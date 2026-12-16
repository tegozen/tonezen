import { View } from 'react-native';
import type { ViewProps } from 'react-native';
import { ui } from './styles';
export function Card({ style, ...props }: ViewProps) {
  return <View {...props} style={[ui.card, style]} />;
}
