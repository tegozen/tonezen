import * as SecureStore from 'expo-secure-store';
import { randomUUID } from 'expo-crypto';
// Session strings can exceed the platform's per-value limit.
export const secureStorage = {
  async getItem(key:string):Promise<string|null> {
    const prefix=await SecureStore.getItemAsync(key);
    if(!prefix)return null;
    const count=Number(await SecureStore.getItemAsync(prefix+'.count'));
    if(!Number.isInteger(count)||count<1||count>100)return null;
    const chunks=await Promise.all(Array.from({length:count},(_,i)=>SecureStore.getItemAsync(prefix+'.'+i)));
    return chunks.some(c=>c===null) ? null : chunks.join('');
  },
  async setItem(key:string,value:string):Promise<void> {
    const prefix='session-'+randomUUID();
    const chunks=value.match(/[\s\S]{1,500}/g) ?? [''];
    for(let i=0;i<chunks.length;i++)await SecureStore.setItemAsync(prefix+'.'+i,chunks[i] ?? '');
    await SecureStore.setItemAsync(prefix+'.count',String(chunks.length));
    const previous=await SecureStore.getItemAsync(key);
    await SecureStore.setItemAsync(key,prefix);
    if(previous)await cleanup(previous);
  },
  async removeItem(key:string):Promise<void> {
    const previous=await SecureStore.getItemAsync(key);await SecureStore.deleteItemAsync(key);
    if(previous)await cleanup(previous);
  },
};
async function cleanup(prefix:string) {
  const count=Number(await SecureStore.getItemAsync(prefix+'.count'));
  if(Number.isInteger(count)&&count<=100)for(let i=0;i<count;i++)await SecureStore.deleteItemAsync(prefix+'.'+i);
  await SecureStore.deleteItemAsync(prefix+'.count');
}
