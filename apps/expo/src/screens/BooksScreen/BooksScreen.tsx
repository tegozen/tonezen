import { errorMessage } from '../../shared/errorMessage';
import { LibraryFilter } from '../../ui/library/LibraryFilter';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useMemo,useState } from 'react';
import { Text,View } from 'react-native';
import { CycleCard } from '../../ui/library/CycleCard';
import { listenedPercent } from '../../domain/progress';
import { bookTracks } from '../../data/catalogRepository';
import { router } from 'expo-router';
import { useAction,useCatalog,useDownloads,useProgress } from '../../app/hooks';
import { playCycle } from '../../playback/actions';
import { playbackDecisions } from '../../shared/decisions';
import { refreshAll } from '../../app/runtime';
import { Button } from '../../shared/ui/Button';
import { Field } from '../../shared/ui/Field';
import { ui } from '../../shared/styles';
export default function BooksScreen() {
  const catalog=useCatalog();const downloads=useDownloads();const heads=useProgress();const action=useAction();
  const [filters,setFilters]=useState(false);
  const [search,setSearch]=useState('');const [offline,setOffline]=useState(false);const [recent,setRecent]=useState(false);
  const cycles=useMemo(()=>{
    const rows=(catalog.data?.cycles ?? []).filter(cycle=>cycle.title.toLowerCase().includes(search.toLowerCase()) && (!offline || cycle.books.some(book=>(catalog.data?.tracks ?? []).some(track=>track.book_id===book.id && downloads.data?.some(row=>row.id===track.id&&row.state==='done')))));
    if(recent)rows.sort((a,b)=>Math.max(0,...(heads.data ?? []).filter(h=>b.books.some(book=>book.id===h.bookId)).map(h=>h.updatedAt))-Math.max(0,...(heads.data ?? []).filter(h=>a.books.some(book=>book.id===h.bookId)).map(h=>h.updatedAt)));
    return rows;
  },[catalog.data,downloads.data,heads.data,search,offline,recent]);
  return <SafeAreaView edges={['top']} style={ui.screen}><FlashList data={cycles} numColumns={2} keyExtractor={item=>item.id} contentContainerStyle={ui.content}
    refreshing={action.isPending} onRefresh={()=>action.mutate(refreshAll)}
    ListHeaderComponent={<View style={ui.stack}><Text style={ui.title}>Книги</Text><Field label="Поиск по циклам" value={search} onChangeText={setSearch}/><Button secondary title="Фильтры и сортировка" onPress={()=>setFilters(true)}/>{action.error?<Text style={ui.error}>{errorMessage(action.error)}</Text>:null}</View>}
    ListEmptyComponent={<Text style={ui.muted}>{catalog.isPending?'Загрузка библиотеки…':'Книг пока нет. Обновите каталог или измените фильтр.'}</Text>}
    renderItem={({item})=>{
      const tracks=(catalog.data?.tracks ?? []).filter(track=>item.books.some(book=>book.id===track.book_id));
      const percent=item.books.length?Math.floor(item.books.reduce((total,book)=>total+listenedPercent(catalog.data?bookTracks(catalog.data,book.id):[],heads.data?.find(head=>head.bookId===book.id)),0)/item.books.length):0;
      const downloaded=tracks.length>0&&tracks.every(track=>downloads.data?.some(row=>row.id===track.id&&row.state==='done'));
      return <CycleCard title={item.title} count={item.books.length} percent={percent} downloaded={downloaded} disabled={action.isPending} onOpen={()=>router.push({pathname:'/cycle/[id]',params:{id:item.id}})} onPlay={()=>action.mutate(async()=>{if(catalog.data)await playCycle(catalog.data,item.id,playbackDecisions)})}/>;
    }}/><LibraryFilter visible={filters} downloaded={offline} recent={recent} onClose={()=>setFilters(false)} onApply={(downloaded,byRecent)=>{setOffline(downloaded);setRecent(byRecent)}}/></SafeAreaView>;
}
