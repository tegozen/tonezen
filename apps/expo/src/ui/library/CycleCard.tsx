import { Pressable,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
interface Props {title:string;count:number;percent:number;downloaded:boolean;disabled:boolean;onOpen:()=>void;onPlay:()=>void}
export function CycleCard({title,count,percent,downloaded,disabled,onOpen,onPlay}:Props) {
  return <View style={ui.gridCell}><Pressable accessibilityRole="button" onPress={onOpen}><LinearGradient colors={['#172033','#0f766e']} style={ui.cover}>
    <Text numberOfLines={4} style={ui.coverTitle}>{title.toUpperCase()}</Text><View><Text style={ui.text}>Книг: {count}</Text><Text style={ui.text}>{percent}% {downloaded?' · Скачано':''}</Text></View>
  </LinearGradient></Pressable><Button secondary title="Воспроизвести" disabled={disabled} onPress={onPlay}/></View>;
}
