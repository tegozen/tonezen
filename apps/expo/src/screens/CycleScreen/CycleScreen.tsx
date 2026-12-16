import { BookListRow } from '../../ui/library/BookListRow';
import { formatTime } from '../../shared/formatTime';
import { useLocalSearchParams,router } from 'expo-router';
import { Text,View } from 'react-native';
import { useAction,useCatalog,useDownloads,useProgress } from '../../app/hooks';
import { bookTracks } from '../../data/catalogRepository';
import { enqueue,priority } from '../../data/downloads/queue';
import { playCycle,markBook } from '../../playback/actions';
import { listenedPercent } from '../../domain/progress';
import { playbackDecisions,confirm } from '../../shared/decisions';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function CycleScreen() {
  const {id}=useLocalSearchParams<{id:string}>();const {data:catalog}=useCatalog();const {data:heads}=useProgress();const {data:downloads}=useDownloads();const action=useAction();
  const cycle=catalog?.cycles.find(row=>row.id===id);
  return <Page title={cycle?.title ?? 'Книги цикла'} error={action.error}>
    {cycle&&catalog?<><Button title="Продолжить цикл" disabled={action.isPending} onPress={()=>action.mutate(()=>playCycle(catalog,id,playbackDecisions))}/>
      <Button secondary title="Скачать цикл" onPress={()=>action.mutate(async()=>{for(const book of cycle.books)for(const track of bookTracks(catalog,book.id))await enqueue(track,priority.USER)})}/>
      <Button secondary title="Настройки новых книг" onPress={()=>router.push({pathname:'/watch/[id]',params:{id}})}/>
      <View style={ui.row}><Button secondary title="Всё прослушано" onPress={()=>action.mutate(async()=>{if(await confirm('Отметить цикл?','Все книги будут отмечены прослушанными.'))for(const book of cycle.books)await markBook(catalog,book.id,true)})}/><Button secondary title="Не прослушано" onPress={()=>action.mutate(async()=>{if(await confirm('Сбросить прогресс?','Позиции всех книг цикла будут сброшены.'))for(const book of cycle.books)await markBook(catalog,book.id,false)})}/></View>
      {cycle.books.map(book=>{const tracks=bookTracks(catalog,book.id);const head=heads?.find(row=>row.bookId===book.id);const done=tracks.length>0&&tracks.every(track=>downloads?.some(row=>row.id===track.id&&row.state==='done'));
        return <BookListRow key={book.id} title={book.title} downloaded={done} meta={listenedPercent(tracks,head)+'%'+(head?' · '+(tracks.find(track=>track.id===head.trackId)?.title ?? 'Глава')+' · '+formatTime(head.positionMs/1000):'')} onPress={()=>router.push({pathname:'/book/[id]',params:{id:book.id}})}/>})}
    </>:<Text style={ui.muted}>Цикл не найден в локальном каталоге.</Text>}
  </Page>;
}
