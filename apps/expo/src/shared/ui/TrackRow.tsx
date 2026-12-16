import { Pressable,Text,View } from 'react-native';
import type { CatalogTrack } from '../../domain/catalog';
import type { Download } from '../../data/downloads/storage';
import { Button } from './Button';
import { ui } from '../styles';
interface Props {track:CatalogTrack;download?:Download;onPlay:()=>void;onDownload:()=>void;onMark?:()=>void;progress?:number}
export function TrackRow({track,download,onPlay,onDownload,onMark,progress}:Props) {
  return <View style={ui.card}><Pressable accessibilityRole="button" onPress={onPlay}><Text style={ui.heading}>{track.title ?? track.filename}</Text><Text style={ui.muted}>{track.artist ?? ''} {track.duration_ms?Math.floor(track.duration_ms/60000)+' мин':''}</Text></Pressable>
    {progress!==undefined?<Text style={ui.muted}>Прослушано: {progress}%</Text>:null}
    {download?.state==='error'?<Text style={ui.error}>{download.error ?? 'Ошибка загрузки'}</Text>:null}
    <View style={ui.row}><Button secondary title={download?.state==='done'?'Скачано':download?.state==='active'?(download.total>0?Math.floor(download.bytes/download.total*100)+'%':'Загрузка…'):download?.state==='queued'?'В очереди':'Скачать'} disabled={download?.state==='done'||download?.state==='active'||download?.state==='queued'} onPress={onDownload}/>
      {onMark?<Button secondary title="Прослушано" onPress={onMark}/>:null}
    </View>
  </View>;
}
