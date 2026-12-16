import { Text } from 'react-native';
import { useAction,useDownloads } from '../../app/hooks';
import { controlDownload } from '../../data/downloads/queue';
import { stop } from '../../playback/commands';
import { confirm } from '../../shared/decisions';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function StorageScreen() {
  const {data:downloads}=useDownloads();const action=useAction();
  const bytes=(downloads ?? []).filter(row=>row.state==='done').reduce((n,row)=>n+row.bytes,0);
  return <Page title="Хранилище" error={action.error}><Text style={ui.heading}>Скачано: {(bytes/1024/1024).toFixed(1)} МБ</Text><Text style={ui.muted}>Удаление аудио сохраняет прогресс прослушивания.</Text><Button secondary title="Удалить все аудиофайлы" disabled={action.isPending} onPress={()=>action.mutate(async()=>{if(!await confirm('Удалить все загрузки?','Для повторного скачивания потребуется сеть.'))return;await stop();for(const row of downloads ?? [])await controlDownload(row.id,'remove')})}/></Page>;
}
