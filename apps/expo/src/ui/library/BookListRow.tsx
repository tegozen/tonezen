import { Pressable,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ui } from '../../shared/styles';
import { rowStyles } from './rowStyles';
interface Props {title:string;meta:string;downloaded:boolean;onPress:()=>void}
export function BookListRow({title,meta,downloaded,onPress}:Props) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={rowStyles.row}>
    <LinearGradient colors={['#172033','#0f766e']} style={rowStyles.cover}><Text style={ui.text}>{title.slice(0,2).toUpperCase()}</Text>{downloaded?<Text style={rowStyles.check}>✓</Text>:null}</LinearGradient>
    <View style={ui.grow}><Text numberOfLines={2} style={ui.heading}>{title}</Text><Text numberOfLines={1} style={ui.muted}>{meta}</Text></View>
  </Pressable>;
}
