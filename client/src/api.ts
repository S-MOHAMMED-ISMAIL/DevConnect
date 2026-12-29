import type { ApiResponse } from '@devconnect/shared';
export const API_ORIGIN=(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
export class ApiError extends Error { constructor(public status:number,message:string){super(message)} }
export async function api<T>(path:string,init:RequestInit={}):Promise<T>{
  let response:Response;
  try{response=await fetch(API_ORIGIN+'/api'+path,{...init,credentials:'include',headers:{...(init.body && !(init.body instanceof FormData)?{'Content-Type':'application/json'}:{}),...init.headers}})}
  catch{throw new ApiError(0,'Cannot reach DevConnect. Check your connection and API server.')}
  let body:ApiResponse<T>;
  try{body=await response.json()}catch{throw new ApiError(response.status,'The server returned an unexpected response.')}
  if(!response.ok||!body.success)throw new ApiError(response.status,body.message||'Request failed.');
  return body.data as T;
}
export const send=<T>(path:string,method:string,data?:unknown)=>api<T>(path,{method,body:data===undefined?undefined:JSON.stringify(data)});
export const errorMessage=(e:unknown)=>e instanceof Error?e.message:'Something went wrong.';
export const splitTags=(s:string)=>[...new Set(s.split(',').map(x=>x.trim()).filter(Boolean))];
