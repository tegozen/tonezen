import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { cachedCatalog } from '../data/catalogRepository';
import { progressFor } from '../data/progressRepository';
import { listDownloads,subscribeDownloads } from '../data/downloads/storage';
import { cachedWatches } from '../data/bookWatchRepository';
import { useSession } from './SessionProvider';
export function useCatalog() {return useQuery({queryKey:['catalog'],queryFn:cachedCatalog});}
export function useProgress() {const {session}=useSession();const owner=session?.user.id ?? 'local';return useQuery({queryKey:['progress',owner],queryFn:()=>progressFor(owner)});}
export function useDownloads() {
  const client=useQueryClient();
  useEffect(()=>subscribeDownloads(()=>{void client.invalidateQueries({queryKey:['downloads']})}),[client]);
  return useQuery({queryKey:['downloads'],queryFn:listDownloads});
}
export function useWatches() {const {session}=useSession();const owner=session?.user.id ?? 'local';return useQuery({queryKey:['watches',owner],enabled:!!session,queryFn:()=>cachedWatches(owner)});}
export function useAction() {
  const client=useQueryClient();
  return useMutation({mutationFn:async(action:()=>Promise<unknown>)=>{await action();},onSuccess:()=>client.invalidateQueries()});
}
