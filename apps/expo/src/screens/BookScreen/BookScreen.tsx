import { useLocalSearchParams } from 'expo-router';
import { Text,View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useAction,useCatalog,useDownloads,useProgress } from '../../app/hooks';
import { bookTracks } from '../../data/catalogRepository';
import { enqueue,priority,controlDownload } from '../../data/downloads/queue';
import { activeOwner,writeProgress } from '../../data/progressRepository';
import { playBook,markBook } from '../../playback/actions';
import { playbackDecisions,confirm } from '../../shared/decisions';
import { Button } from '../../shared/ui/Button';
import { TrackRow } from '../../shared/ui/TrackRow';
import { errorMessage } from '../../shared/errorMessage';
import { ui } from '../../shared/styles';
export default function BookScreen() {
  const {id}=useLocalSearchParams<{id:string}>();const {data:catalog}=useCatalog();const {data:downloads}=useDownloads();const {data:heads}=useProgress();const action=useAction();
  const book=catalog?.cycles.flatMap(cycle=>cycle.books).find(row=>row.id===id) ?? catalog?.albums.find(row=>row.id===id);
  const tracks=catalog?bookTracks(catalog,id):[];const head=heads?.find(row=>row.bookId===id);
  const headIndex=tracks.findIndex(track=>track.id===head?.trackId);
  return <View style={ui.screen}><FlashList data={tracks} keyExtractor={track=>track.id} contentContainerStyle={ui.content}
    ListHeaderComponent={<View style={ui.stack}><Text style={ui.title}>{book?.title ?? 'Главы'}</Text><Text style={ui.muted}>{book?.author}</Text>
      {action.error?<Text accessibilityRole="alert" style={ui.error}>{errorMessage(action.error)}</Text>:null}
      {catalog?<Button title={head?.positionMs?'Продолжить':'Воспроизвести'} disabled={action.isPending} onPress={()=>action.mutate(()=>playBook(catalog,id,playbackDecisions))}/>:null}
      <Text style={ui.muted}>Скачано: {tracks.filter(track=>downloads?.some(row=>row.id===track.id&&row.state==='done')).length} / {tracks.length}</Text>
      <Button secondary title="Скачать все главы" onPress={()=>action.mutate(async()=>{for(const track of tracks)await enqueue(track,priority.USER)})}/>
      <View style={ui.row}><Button secondary title="Прослушано" onPress={()=>action.mutate(async()=>{if(catalog)await markBook(catalog,id,true)})}/><Button secondary title="Не прослушано" onPress={()=>action.mutate(async()=>{if(catalog&&await confirm('Сбросить прогресс?','Книга будет отмечена непрослушанной.'))await markBook(catalog,id,false)})}/><Button secondary title="Удалить загрузки" onPress={()=>action.mutate(async()=>{if(await confirm('Удалить аудиофайлы?','Прогресс сохранится.'))for(const track of tracks)await controlDownload(track.id,'remove')})}/></View>
    </View>}
    ListEmptyComponent={<Text style={ui.muted}>В книге нет глав.</Text>}
    renderItem={({item:track,index})=><TrackRow track={track} download={downloads?.find(row=>row.id===track.id)} progress={head?index<headIndex?100:head.trackId===track.id&&track.duration_ms?Math.min(100,Math.floor(head.positionMs/track.duration_ms*100)):0:0}
      onPlay={()=>{if(catalog)action.mutate(()=>playBook(catalog,id,playbackDecisions,track.id))}}
      onDownload={()=>action.mutate(()=>enqueue(track,priority.USER))}
      onMark={()=>action.mutate(async()=>{await writeProgress(await activeOwner(),id,track.id,track.duration_ms ?? 1)})}/>}/></View>;
}
