import { View } from 'react-native';
import type { ViewProps } from 'react-native';
import { useUi } from './styles';
export function Card({ style, ...props }: ViewProps) {
  const ui = useUi();
  return <View {...props} style={[ui.card, style]} />;
}
