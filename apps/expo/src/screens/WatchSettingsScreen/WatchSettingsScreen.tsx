import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { useAction,useCatalog,useWatches } from '../../app/hooks';
import { useSession } from '../../app/SessionProvider';
import { saveWatch } from '../../data/bookWatchRepository';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { Field } from '../../shared/ui/Field';
import { ui } from '../../shared/styles';
export default function WatchSettingsScreen() {
  const {id}=useLocalSearchParams<{id:string}>();const {session}=useSession();const {data:catalog}=useCatalog();const {data:snapshot}=useWatches();const action=useAction();
  const watch=snapshot?.watches.find(row=>row.cycle_id===id);const cycle=catalog?.cycles.find(row=>row.id===id);
  const [title,setTitle]=useState<string>();const [baza,setBaza]=useState<string>();const [all,setAll]=useState<string>();const [enabled,setEnabled]=useState<boolean>();const [saved,setSaved]=useState(false);
  const display=title ?? watch?.display_title ?? cycle?.title ?? '';
  const bazaValue=baza ?? watch?.queries.filter(q=>q.provider==='baza_knig').map(q=>q.query).join('\n') ?? cycle?.title ?? '';
  const allValue=all ?? watch?.queries.filter(q=>q.provider==='allbookerka').map(q=>q.query).join('\n') ?? cycle?.title ?? '';
  const active=enabled ?? watch?.enabled ?? true;
  return <Page title="Настройки новых книг" error={action.error}>
    <Field label="Название цикла" value={display} onChangeText={setTitle}/><Field label="База книг: запросы по одному на строку" multiline value={bazaValue} onChangeText={setBaza}/><Field label="Аудиокниги: запросы по одному на строку" multiline value={allValue} onChangeText={setAll}/>
    <Button secondary title={active?'Проверка включена':'Проверка выключена'} onPress={()=>setEnabled(!active)}/>
    <Button title="Сохранить" disabled={action.isPending} onPress={()=>action.mutate(async()=>{
      if(!display.trim())throw new Error('Укажите название');
      const queries=[...bazaValue.split('\n').map(query=>({provider:'baza_knig' as const,query:query.trim(),enabled:true})),...allValue.split('\n').map(query=>({provider:'allbookerka' as const,query:query.trim(),enabled:true}))].filter(query=>query.query);
      if(display.length>200||queries.length>40||queries.some(q=>q.query.length>200))throw new Error('Слишком длинное название или поисковый запрос');
      await saveWatch(session?.user.id ?? '',id,{display_title:display,enabled:active,queries});setSaved(true);
    })}/>{saved?<Text style={ui.muted}>Настройки сохранены.</Text>:null}
  </Page>;
}
