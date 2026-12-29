import { create } from 'zustand';
export const useUI=create<{toast:string;kind:'success'|'error';show:(toast:string,kind?:'success'|'error')=>void;clear:()=>void}>(set=>({toast:'',kind:'success',show:(toast,kind='success')=>set({toast,kind}),clear:()=>set({toast:''})}));
