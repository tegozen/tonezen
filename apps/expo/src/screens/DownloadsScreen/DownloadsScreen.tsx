import { Text,View } from 'react-native';
import { useAction,useDownloads } from '../../app/hooks';
import { controlDownload } from '../../data/downloads/queue';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function DownloadsScreen() {
  const {data:downloads}=useDownloads();const action=useAction();
  return <Page safeArea title="Загрузки" error={action.error}>
    {!downloads?.length?<Text style={ui.muted}>Очередь загрузок пуста.</Text>:null}
    {downloads?.map(row=><View key={row.id} style={ui.card}><Text style={ui.heading}>{row.title}</Text><Text style={ui.muted}>{row.state==='done'?'Скачано':row.state==='queued'?'В очереди':row.state==='paused'?'Приостановлено':row.state==='error'?(row.error ?? 'Ошибка загрузки'):row.total>0?Math.floor(row.bytes/row.total*100)+'%':'Загрузка…'}</Text><View style={ui.row}>
      {row.state==='active'?<Button secondary title="Пауза" onPress={()=>action.mutate(()=>controlDownload(row.id,'pause'))}/>:null}
      {row.state==='paused'||row.state==='error'?<Button secondary title="Продолжить" onPress={()=>action.mutate(()=>controlDownload(row.id,'resume'))}/>:null}
      <Button secondary title="Удалить" onPress={()=>action.mutate(()=>controlDownload(row.id,'remove'))}/></View></View>)}
  </Page>;
}
