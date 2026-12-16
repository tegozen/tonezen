import { Text,TextInput,View } from 'react-native';
import { ui } from '../styles';
import { colors } from '../theme';
interface Props {label:string;value:string;onChangeText:(value:string)=>void;secure?:boolean;email?:boolean;multiline?:boolean}
export function Field({label,value,onChangeText,secure,email,multiline}:Props) {
  return <View style={ui.field}><Text style={ui.muted}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} secureTextEntry={secure} autoCapitalize={email||secure?'none':'sentences'} keyboardType={email?'email-address':'default'} multiline={multiline} placeholderTextColor={colors.secondary} style={ui.input}/></View>;
}
