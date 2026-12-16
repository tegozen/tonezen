import { useState } from 'react';
import { Pressable,Text,View } from 'react-native';
import { useActiveMediaItem,useIsPlaying,useProgress } from '@rntp/player';
import { useAction } from '../../../app/hooks';
import { pause,resume } from '../../../playback/commands';
import { usePlaybackError } from '../../../playback/state';
import { NowPlaying } from '../NowPlaying/NowPlaying';
import { Button } from '../../../shared/ui/Button';
import { styles } from './styles';
export function MiniPlayer() {
  const item=useActiveMediaItem();const playing=useIsPlaying();const progress=useProgress();const error=usePlaybackError();const action=useAction();const [expanded,setExpanded]=useState(false);
  if(!item)return error?<Text style={styles.error}>{error}</Text>:null;
  return <View style={styles.container}><View style={[styles.progress,{width:(progress.duration?Math.min(100,progress.position/progress.duration*100):0)+'%'}]}/>
    <View style={styles.row}><Pressable accessibilityRole="button" accessibilityLabel="Открыть плеер" style={styles.info} onPress={()=>setExpanded(true)}><Text numberOfLines={1} style={styles.title}>{item.title}</Text><Text numberOfLines={1} style={styles.meta}>{error ?? action.error?.message ?? item.artist ?? 'Сейчас играет'}</Text></Pressable><Button title={playing?'Пауза':'Играть'} onPress={()=>action.mutate(playing?pause:resume)}/></View>
    <NowPlaying visible={expanded} onClose={()=>setExpanded(false)}/>
  </View>;
}
