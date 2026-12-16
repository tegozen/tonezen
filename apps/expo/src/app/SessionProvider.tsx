import { createContext,useContext,useEffect,useState } from 'react';
import type { PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';
import { startRuntime } from './runtime';
interface State {session:Session|null;ready:boolean;error?:string}
const SessionContext=createContext<State>({session:null,ready:false});
export function SessionProvider({children}:PropsWithChildren) {
  const [state,setState]=useState<State>({session:null,ready:false});
  useEffect(()=>{
    let cleanup:(()=>void)|undefined;let gone=false;
    startRuntime(session=>{if(!gone)setState(previous=>({...previous,session,ready:true}))},error=>{if(!gone)setState(previous=>({...previous,error}))})
      .then(dispose=>{if(gone)dispose();else cleanup=dispose})
      .catch(error=>{if(!gone)setState({session:null,ready:true,error:error instanceof Error?error.message:'Ошибка запуска'})});
    return ()=>{gone=true;cleanup?.()};
  },[]);
  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}
export const useSession=()=>useContext(SessionContext);
