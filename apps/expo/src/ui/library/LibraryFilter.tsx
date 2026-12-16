import { useEffect,useState } from 'react';
import { Modal,Text,View } from 'react-native';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
import { styles } from './styles';
interface Props {visible:boolean;downloaded:boolean;recent:boolean;onApply:(downloaded:boolean,recent:boolean)=>void;onClose:()=>void}
export function LibraryFilter({visible,downloaded,recent,onApply,onClose}:Props) {
  const [localOnly,setLocalOnly]=useState(downloaded);const [byRecent,setByRecent]=useState(recent);
  useEffect(()=>{if(visible){setLocalOnly(downloaded);setByRecent(recent)}},[visible,downloaded,recent]);
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}><View style={styles.backdrop}><View style={styles.sheet}>
    <Text style={ui.title}>Фильтр библиотеки</Text><Button secondary title={localOnly?'Только скачанные':'Все книги'} onPress={()=>setLocalOnly(!localOnly)}/><Button secondary title={byRecent?'По прослушиванию':'По названию'} onPress={()=>setByRecent(!byRecent)}/>
    <Button secondary title="Сбросить" onPress={()=>{setLocalOnly(false);setByRecent(false)}}/><Button title="Применить" onPress={()=>{onApply(localOnly,byRecent);onClose()}}/><Button secondary title="Отмена" onPress={onClose}/>
  </View></View></Modal>;
}
