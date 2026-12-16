import { z } from 'zod';
import { bookSchema,catalogSchema,cycleSchema,trackSchema } from '../domain/catalog';
import type { Catalog,CatalogTrack } from '../domain/catalog';
import { request } from './remote/http';
import { readCache,writeCache } from './store';
export const emptyCatalog:Catalog={cycles:[],albums:[],tracks:[]};
export async function cachedCatalog():Promise<Catalog> {return await readCache('catalog',input=>catalogSchema.parse(input)) ?? emptyCatalog;}
let refresh:Promise<Catalog>|undefined;
export function refreshCatalog():Promise<Catalog> {
  refresh ??= Promise.all([request('/catalog/cycles'),request('/catalog/music'),request('/catalog/tracks')]).then(async ([cycles,music,tracks])=>{
    const catalog:Catalog={cycles:z.object({cycles:z.array(cycleSchema)}).parse(cycles).cycles,
      albums:z.object({albums:z.array(bookSchema)}).parse(music).albums,
      tracks:z.object({tracks:z.array(trackSchema)}).parse(tracks).tracks};
    await writeCache('catalog',catalog);return catalog;
  }).finally(()=>{refresh=undefined});return refresh;
}
export function bookTracks(catalog:Catalog,bookId:string):CatalogTrack[] {
  return catalog.tracks.filter(t=>t.book_id===bookId).sort((a,b)=>a.sort_order-b.sort_order);
}
