import { useState } from 'react';
import { Linking,Text,View } from 'react-native';
import { useAction,useWatches } from '../../app/hooks';
import { useSession } from '../../app/SessionProvider';
import { checkBooks,refreshWatches,markEventsRead } from '../../data/bookWatchRepository';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function BookWatchScreen() {
  const {session}=useSession();const {data:snapshot}=useWatches();const action=useAction();const [filter,setFilter]=useState('all');
  const owner=session?.user.id ?? '';
  const events=(snapshot?.events ?? []).filter(event=>filter==='all'||filter==='unread'&&!event.read_at||filter==='errors'&&event.kind==='provider_error'||filter==='completed'&&event.status==='completed');
  return <Page onRefresh={()=>action.mutate(()=>refreshWatches(owner))} refreshing={action.isPending} title="Новые книги" error={action.error}>
    <View style={ui.row}><Button secondary title="Все" onPress={()=>setFilter('all')}/><Button secondary title="Непрочитанные" onPress={()=>setFilter('unread')}/><Button secondary title="В каталоге" onPress={()=>setFilter('completed')}/><Button secondary title="Ошибки" onPress={()=>setFilter('errors')}/></View>
    <Button title="Обновить" disabled={action.isPending} onPress={()=>action.mutate(()=>refreshWatches(owner))}/><Button secondary title="Проверить новые книги" disabled={action.isPending} onPress={()=>action.mutate(()=>checkBooks(owner))}/>
    {snapshot?.unread_count?<Button secondary title="Отметить всё прочитанным" onPress={()=>action.mutate(()=>markEventsRead(owner,snapshot.events.filter(event=>!event.read_at).map(event=>event.id)))}/>:null}
    {!events.length?<Text style={ui.muted}>Для выбранного фильтра событий нет.</Text>:null}
    {events.map(event=><View key={event.id} style={ui.card}><Text style={ui.heading}>{event.title}</Text><Text style={ui.muted}>{event.kind==='provider_error'?'Ошибка проверки':event.status==='completed'?'Книга появилась в каталоге':event.read_at?'Прочитано':'Новое событие'} · {new Date(event.first_seen_at).toLocaleDateString('ru-RU')}</Text>
      {event.links.map(link=><Button secondary key={link.provider+link.url} title={link.provider==='baza_knig'?'База книг':'Аудиокниги'} onPress={()=>action.mutate(async()=>{if(!/^https?:\/\//.test(link.url))throw new Error('Некорректная ссылка');await Linking.openURL(link.url)})}/>)}
      {!event.read_at?<Button secondary title="Прочитано" onPress={()=>action.mutate(()=>markEventsRead(owner,[event.id]))}/>:null}
    </View>)}
  </Page>;
}
