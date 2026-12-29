import { useMutation,useQueryClient } from '@tanstack/react-query';
import { useUI } from './store';
import { errorMessage } from './api';
export function useAction<T>(fn:(value:T)=>Promise<unknown>,message:string,keys:string[],after?:()=>void){
 const qc=useQueryClient(),show=useUI(s=>s.show);
 return useMutation({mutationFn:fn,onSuccess:async()=>{await Promise.all(keys.map(key=>qc.invalidateQueries({queryKey:[key]})));show(message);after?.()},onError:e=>show(errorMessage(e),'error')})
}
