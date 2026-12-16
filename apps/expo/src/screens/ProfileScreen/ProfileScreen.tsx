import { useNetInfo } from '@react-native-community/netinfo';
import { readCache } from '../../data/store';
import { z } from 'zod';
import { Text,View,Image } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { useSession } from '../../app/SessionProvider';
import { useAction,useProgress,useWatches } from '../../app/hooks';
import { refreshAll } from '../../app/runtime';
import { logout } from '../../data/authRepository';
import { cachedProfile } from '../../data/profileRepository';
import { request } from '../../data/remote/http';
import { confirm } from '../../shared/decisions';
import { Page } from '../../shared/ui/Page';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function ProfileScreen() {
  const network=useNetInfo();
  const {session,error}=useSession();const action=useAction();const heads=useProgress();const watches=useWatches();
  const owner=session?.user.id ?? '';
  const profile=useQuery({queryKey:['profile',owner],queryFn:async()=>await cachedProfile(owner) ?? null,enabled:!!owner});
  const lastSync=useQuery({queryKey:['last-sync',owner],queryFn:async()=>await readCache('last-sync:'+owner,input=>z.number().parse(input)) ?? null});
  const referral=useQuery({queryKey:['referral',owner],queryFn:async()=>z.object({code:z.string()}).parse(await request('/auth/referral-code')),enabled:false});
  return <Page safeArea title="Профиль" error={action.error ?? error}>
    <Text style={ui.muted}>{network.isConnected&&network.isInternetReachable!==false?'В сети':'Нет сети'}</Text>
    <View style={ui.card}>{profile.data?.avatar_url?<Image source={{uri:profile.data.avatar_url}} style={ui.avatar}/>:null}<Text style={ui.heading}>{profile.data?.display_name ?? (typeof session?.user.user_metadata.display_name==='string'?session.user.user_metadata.display_name:session?.user.email)}</Text><Text style={ui.muted}>{session?.user.email}</Text><Button secondary title="Настройки аккаунта" onPress={()=>router.push('/account')}/></View>
    <View style={ui.card}><Text style={ui.heading}>Синхронизация аудиокниг</Text><Text style={ui.muted}>{lastSync.data?'Обновлено: '+new Date(lastSync.data).toLocaleString('ru-RU'):'Синхронизация ещё не выполнялась'}</Text><Text style={ui.muted}>Ожидает: {heads.data?.filter(head=>head.pending).length ?? 0}</Text><Button secondary title="Синхронизировать" disabled={action.isPending} onPress={()=>action.mutate(refreshAll)}/></View>
    <Button secondary title={'Новые книги'+(watches.data?.unread_count?' · '+watches.data.unread_count:'')} onPress={()=>router.push('/book-watch')}/>
    <Button secondary title="Разрешить уведомления о книгах" onPress={()=>action.mutate(async()=>{const result=await Notifications.requestPermissionsAsync();if(!result.granted)throw new Error('Уведомления отключены в настройках устройства')})}/>
    <Button secondary title="Хранилище" onPress={()=>router.push('/storage')}/>
    <Button secondary title="Показать код приглашения" onPress={()=>{void referral.refetch()}}/>
    {referral.data?<Text selectable style={ui.text}>{referral.data.code}</Text>:null}
    <Button secondary title="Выйти" onPress={()=>action.mutate(async()=>{if(await confirm('Выйти из аккаунта?','Файлы и прогресс останутся на устройстве.'))await logout()})}/>
  </Page>;
}
