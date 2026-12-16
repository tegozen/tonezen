import { Pressable,Text } from 'react-native';
import { ui } from '../styles';
interface Props {title:string;onPress:()=>void;disabled?:boolean;secondary?:boolean}
export function Button({title,onPress,disabled,secondary}:Props) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[ui.button,secondary&&ui.secondary,disabled&&ui.disabled]}><Text style={[ui.buttonText,secondary&&ui.secondaryText]}>{title}</Text></Pressable>;
}
