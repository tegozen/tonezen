import { errorMessage } from '../../shared/errorMessage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useActiveMediaItem,useIsPlaying } from '@rntp/player';
import { FlashList } from '@shopify/flash-list';
import { useMemo,useState } from 'react';
import { Text,View } from 'react-native';
import { useAction,useCatalog,useDownloads } from '../../app/hooks';
import { playQueue,pause,resume } from '../../playback/commands';
import { enqueue,priority } from '../../data/downloads/queue';
import { refreshAll } from '../../app/runtime';
import { Button } from '../../shared/ui/Button';
import { Field } from '../../shared/ui/Field';
import { TrackRow } from '../../shared/ui/TrackRow';
import { ui } from '../../shared/styles';
export default function MusicScreen() {
  const current=useActiveMediaItem();const playing=useIsPlaying();
  const {data:catalog}=useCatalog();const {data:downloads}=useDownloads();const action=useAction();const [search,setSearch]=useState('');const [offline,setOffline]=useState(false);
  const tracks=useMemo(()=>{const books=new Set(catalog?.albums.map(book=>book.id));return (catalog?.tracks ?? []).filter(track=>books.has(track.book_id))},[catalog]);
  const wave=useMemo(()=>{const result=[...tracks];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const a=result[i];const b=result[j];if(a&&b){result[i]=b;result[j]=a}}return result},[tracks]);
  const visible=tracks.filter(track=>(track.title??track.filename).toLowerCase().includes(search.toLowerCase()) && (!offline||downloads?.some(row=>row.id===track.id&&row.state==='done')));
  return <SafeAreaView edges={['top']} style={ui.screen}><FlashList data={visible} keyExtractor={item=>item.id} contentContainerStyle={ui.content} refreshing={action.isPending} onRefresh={()=>action.mutate(refreshAll)}
    ListHeaderComponent={<View style={ui.stack}><Text style={ui.title}>Музыка</Text><View style={ui.card}><Text style={ui.heading}>Моя волна</Text><Text style={ui.text}>{tracks.some(track=>track.id===current?.mediaId)?current?.title:wave[0]?.title ?? 'Добавьте музыку в каталог'}</Text><Button title={tracks.some(track=>track.id===current?.mediaId)&&playing?'Пауза':'Воспроизвести'} disabled={!wave.length||action.isPending} onPress={()=>action.mutate(()=>tracks.some(track=>track.id===current?.mediaId)?(playing?pause():resume()):playQueue(wave.map(track=>track.id),0,0,true,true))}/></View>
      <Field label="Поиск музыки" value={search} onChangeText={setSearch}/><Button secondary title={offline?'Только скачанные':'Все треки'} onPress={()=>setOffline(!offline)}/><Button secondary title="Скачать всё" onPress={()=>action.mutate(async()=>{for(const track of tracks)await enqueue(track,priority.USER)})}/>{action.error?<Text style={ui.error}>{errorMessage(action.error)}</Text>:null}</View>}
    ListEmptyComponent={<Text style={ui.muted}>Треки не найдены.</Text>}
    renderItem={({item,index})=><TrackRow track={item} download={downloads?.find(row=>row.id===item.id)} onPlay={()=>action.mutate(()=>playQueue(visible.map(track=>track.id),index,0,true))} onDownload={()=>action.mutate(()=>enqueue(item,priority.USER))}/>}/></SafeAreaView>;
}
