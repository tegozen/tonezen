import { useState } from 'react';
import { Modal,Text,View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { useActiveMediaItem,useIsPlaying,useProgress } from '@rntp/player';
import { pause,resume,seekBy,seekTo,advance,setSpeed } from '../../../playback/commands';
import { usePlaybackError } from '../../../playback/state';
import { useAction } from '../../../app/hooks';
import { Button } from '../../../shared/ui/Button';
import { formatTime } from '../../../shared/formatTime';
import { colors } from '../../../shared/theme';
import { ui } from '../../../shared/styles';
import { styles } from './styles';
interface Props {visible:boolean;onClose:()=>void}
export function NowPlaying({visible,onClose}:Props) {
  const item=useActiveMediaItem();const playing=useIsPlaying();const progress=useProgress();const error=usePlaybackError();const action=useAction();const [speed,updateSpeed]=useState(1);
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}><SafeAreaView style={styles.backdrop}><View style={styles.sheet}>
    <Button secondary title="Свернуть" onPress={onClose}/><View style={styles.cover}><Text style={styles.initial}>T</Text></View>
    <Text style={ui.title}>{item?.title ?? 'Воспроизведение'}</Text><Text style={ui.muted}>{item?.artist}</Text>
    {error||action.error?<Text accessibilityRole="alert" style={ui.error}>{error ?? action.error?.message}</Text>:null}
    <Slider accessibilityLabel="Позиция воспроизведения" minimumValue={0} maximumValue={Math.max(1,progress.duration)} value={progress.position} minimumTrackTintColor={colors.teal} maximumTrackTintColor={colors.border} thumbTintColor={colors.teal} onSlidingComplete={position=>action.mutate(()=>seekTo(position))}/>
    <Text style={ui.muted}>{formatTime(progress.position)} / {formatTime(progress.duration)}</Text>
    <View style={ui.row}><Button secondary title="−15 с" onPress={()=>action.mutate(()=>seekBy(-15))}/><Button title={playing?'Пауза':'Продолжить'} onPress={()=>action.mutate(playing?pause:resume)}/><Button secondary title="+15 с" onPress={()=>action.mutate(()=>seekBy(15))}/></View>
    <View style={ui.row}><Button secondary title="Предыдущая" onPress={()=>action.mutate(()=>advance(-1))}/><Button secondary title="Следующая" onPress={()=>action.mutate(()=>advance())}/></View>
    <View style={ui.row}>{[0.75,1,1.25,1.5,2].map(value=><Button key={value} secondary={speed!==value} title={value+'×'} onPress={()=>action.mutate(async()=>{await setSpeed(value);updateSpeed(value)})}/>)}</View>
  </View></SafeAreaView></Modal>;
}
