import { useSyncExternalStore } from 'react';
let error:string|undefined;
const listeners=new Set<()=>void>();
export function playbackError(message:string|undefined) {error=message;for(const listener of listeners)listener();}
export function usePlaybackError() {return useSyncExternalStore(listener=>{listeners.add(listener);return()=>{listeners.delete(listener)}},()=>error);}
