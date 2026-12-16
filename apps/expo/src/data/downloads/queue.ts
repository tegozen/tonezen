import { createDownloadTask,getExistingDownloadTasks,completeHandler,setConfig } from '@kesha-antonov/react-native-background-downloader';
import { Directory,File,Paths } from 'expo-file-system';
import NetInfo from '@react-native-community/netinfo';
import { z } from 'zod';
import type { CatalogTrack } from '../../domain/catalog';
import { request } from '../remote/http';
import { listDownloads,saveDownload,removeDownload } from './storage';
import type { Download } from './storage';
export const priority={USER:0,PLAY:1,PREFETCH:2,BULK:3};
type Task=ReturnType<typeof createDownloadTask>;
const tasks=new Map<string,Task>();
let starting=false;
let restored=false;
let recovery:Promise<void>|undefined;
const waiters=new Map<string,Array<{resolve:(uri:string)=>void;reject:(error:Error)=>void}>>();
function settle(id:string,uri?:string,error?:Error) {
  for(const waiter of waiters.get(id) ?? []) {if(uri)waiter.resolve(uri);else waiter.reject(error ?? new Error('Загрузка отменена'));}
  waiters.delete(id);
}
export async function localFile(id:string):Promise<string|undefined> {
  const row=(await listDownloads()).find(item=>item.id===id);
  return row?.state==='done' && new File(row.uri).exists ? row.uri : undefined;
}
export async function enqueue(track:CatalogTrack,rank:number):Promise<void> {
  if(await localFile(track.id))return;
  const network=await NetInfo.fetch();if(!network.isConnected || network.isInternetReachable===false){if(rank===priority.USER)throw new Error('Нет сети');if(rank===priority.PREFETCH)return;}
  const existing=(await listDownloads()).find(row=>row.id===track.id);
  if(existing && ['active','paused','queued'].includes(existing.state)) {
    await saveDownload({...existing,priority:Math.min(rank,existing.priority)});await pump();return;
  }
  const directory=new Directory(Paths.document,'downloads');directory.create({intermediates:true,idempotent:true});
  await saveDownload({id:track.id,title:track.title ?? track.filename,state:'queued',priority:rank,uri:new File(directory,track.id+'.audio').uri,bytes:0,total:0,attempt:0});
  await pump();
}
export async function awaitFile(track:CatalogTrack):Promise<string> {
  const uri=await localFile(track.id);if(uri)return uri;
  const network=await NetInfo.fetch();if(!network.isConnected || network.isInternetReachable===false)throw new Error('Нет сети. Глава не скачана.');
  await enqueue(track,priority.PLAY);
  const now=await localFile(track.id);if(now)return now;
  const current=(await listDownloads()).find(row=>row.id===track.id);
  if(current?.state==='error')throw new Error(current.error ?? 'Ошибка загрузки');
  if(current?.state==='paused')await controlDownload(track.id,'resume');
  return new Promise((resolve,reject)=>{
    const list=waiters.get(track.id) ?? [];list.push({resolve,reject});waiters.set(track.id,list);
    void listDownloads().then(rows=>{
      const row=rows.find(item=>item.id===track.id);
      if(row?.state==='done')settle(track.id,row.uri);
      if(row?.state==='error')settle(track.id,undefined,new Error(row.error ?? 'Ошибка загрузки'));
    }).catch(error=>settle(track.id,undefined,error instanceof Error?error:new Error('Ошибка загрузки')));
  });
}
function attach(task:Task,row:Download):void {
  tasks.set(row.id,task);
  task.progress(({bytesDownloaded,bytesTotal})=>{
    if(tasks.get(row.id)!==task || task.state==='PAUSED' || row.state==='done')return;
    row={...row,state:'active',bytes:bytesDownloaded,total:bytesTotal};void saveDownload(row);
  }).done(async()=>{
    if(tasks.get(row.id)!==task)return;
    try {
      const partial=new File(row.uri+'.part');
      if(!partial.exists || partial.size===0 || (task.bytesTotal>0 && partial.size!==task.bytesTotal))throw new Error('Файл загрузки пуст');
      await partial.move(new File(row.uri));
      row={...row,state:'done',bytes:new File(row.uri).size};await saveDownload(row);settle(row.id,row.uri);
    }catch(error){await fail(row,error instanceof Error?error.message:'Ошибка сохранения');}
    finally{tasks.delete(row.id);completeHandler(row.id);void pump();}
  }).error(async({error,errorCode})=>{
    if(tasks.get(row.id)!==task)return;
    tasks.delete(row.id);completeHandler(row.id);
    if((errorCode===401 || errorCode===403) && row.attempt<1) {
      await saveDownload({...row,state:'queued',attempt:row.attempt+1});
    }else await fail(row,errorCode===-1?'Загрузка отменена':error);
    void pump();
  });
}
async function fail(row:Download,message:string) {message=/[А-Яа-яЁё]/.test(message)?message:'Ошибка загрузки. Повторите попытку.';await saveDownload({...row,state:'error',error:message});settle(row.id,undefined,new Error(message));}
export async function pump():Promise<void> {
  if(!restored){await restoreDownloads();return;}
  if(starting || [...tasks.values()].some(task=>task.state!=='PAUSED'))return;
  starting=true;
  try {
    const network=await NetInfo.fetch();if(!network.isConnected || network.isInternetReachable===false)return;
    const row=(await listDownloads()).filter(item=>item.state==='queued').sort((a,b)=>a.priority-b.priority)[0];if(!row)return;
    try {
      const payload=z.object({urls:z.array(z.object({track_id:z.string(),url:z.string().url()}))}).parse(await request('/downloads/sign',{track_ids:[row.id]}));
      const url=payload.urls.find(item=>item.track_id===row.id)?.url;if(!url)throw new Error('Не удалось получить ссылку');
      const partial=new File(row.uri+'.part');if(partial.exists)await partial.delete();
      await saveDownload({...row,state:'active',error:undefined});
      const task=createDownloadTask({id:row.id,url,destination:row.uri+'.part'});attach(task,row);task.start();
    }catch(error){await fail(row,error instanceof Error?error.message:'Ошибка загрузки');}
  }finally{starting=false;}
  if(!tasks.size && (await listDownloads()).some(row=>row.state==='queued'))void pump();
}
export function restoreDownloads():Promise<void> {recovery ??= recoverDownloads().catch(error=>{recovery=undefined;throw error});return recovery;}
async function recoverDownloads():Promise<void> {
  setConfig({maxParallelDownloads:1,showNotificationsEnabled:true,notificationsGrouping:{enabled:true,texts:{downloadTitle:'Tonezen',downloadStarting:'Подготовка загрузки…',downloadProgress:'Загрузка: {progress}%',downloadPaused:'Приостановлено',downloadFinished:'Загружено',downloadCancel:'Отмена',groupTitle:'Загрузки',groupText:'Загружается файлов: {count}'}}});
  const existing=await getExistingDownloadTasks();const rows=await listDownloads();
  const completed=new Set<string>();
  for(const task of existing) {
    const row=rows.find(item=>item.id===task.id);if(!row){await task.stop();continue;}
    if(task.state==='DONE') {
      const partial=new File(row.uri+'.part');const final=new File(row.uri);
      if(partial.exists)await partial.move(final);
      if(final.exists&&final.size>0)await saveDownload({...row,state:'done',bytes:final.size});
      else await fail(row,'Файл загрузки недоступен');
      completed.add(row.id);completeHandler(row.id);continue;
    }
    if(task.state==='FAILED'||task.state==='STOPPED') {
      await task.stop();await fail(row,'Загрузка прервана. Повторите попытку.');completed.add(row.id);continue;
    }
    attach(task,row);
    if(task.state==='PAUSED')await saveDownload({...row,state:'paused'});
  }
  for(const row of rows) {
    if(completed.has(row.id))continue;
    if(row.state==='active' && !tasks.has(row.id))await saveDownload({...row,state:'queued'});
    if(row.state==='done' && !new File(row.uri).exists)await saveDownload({...row,state:'error',error:'Файл удалён'});
  }
  restored=true;await pump();
}
export async function controlDownload(id:string,action:'pause'|'resume'|'remove'):Promise<void> {
  const row=(await listDownloads()).find(item=>item.id===id);if(!row)return;
  const task=tasks.get(id);
  if(action==='pause') {if(task)await task.pause();await saveDownload({...row,state:'paused'});await pump();return;}
  if(action==='resume') {
    if(task){await task.resume();await saveDownload({...row,state:'active'});}
    else{await saveDownload({...row,state:'queued',error:undefined,attempt:0});await pump();}return;
  }
  tasks.delete(id);if(task)await task.stop();
  for(const uri of [row.uri,row.uri+'.part']){const file=new File(uri);if(file.exists)await file.delete();}
  await removeDownload(id);settle(id);await pump();
}
