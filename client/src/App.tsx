import { useEffect } from 'react';
import { Routes,Route,NavLink,Link,Navigate,Outlet,useNavigate } from 'react-router-dom';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { Home,Compass,Users,BookOpen,Bell,UserRound,LogOut,Search,CheckCircle2,AlertCircle,X,Menu,ArrowUpRight } from 'lucide-react';
import { io } from 'socket.io-client';
import type { PublicUser,Notification } from '@devconnect/shared';
import { api,send,API_ORIGIN,errorMessage,ApiError } from './api';
import { Avatar,brand,Loading,ErrorState,Empty } from './components';
import { useUI } from './store';
import { AuthPage } from './auth';
import { DashboardPage,DiscoverPage } from './discovery';
import { ProfilePage } from './profile';
import { BlogPage,PostPage,PostEditor } from './blog';
import { NetworkPage,NotificationsPage } from './network';
import { useState,type FormEvent } from 'react';
const links=[{path:'/',label:'Overview',icon:Home},{path:'/discover',label:'Discover',icon:Compass},{path:'/network',label:'My network',icon:Users},{path:'/posts',label:'Articles',icon:BookOpen},{path:'/notifications',label:'Notifications',icon:Bell}];
function Toast(){const {toast,kind,clear}=useUI();useEffect(()=>{if(toast){const t=setTimeout(clear,4500);return()=>clearTimeout(t)}},[toast,clear]);return toast?<div className={'toast '+kind} role="status">{kind==='success'?<CheckCircle2 size={20}/>:<AlertCircle size={20}/>}<span>{toast}</span><button aria-label="Dismiss" onClick={clear}><X size={18}/></button></div>:null}
export function useMe(){const query=useQuery<PublicUser>({queryKey:['me'],queryFn:()=>api('/auth/me'),retry:false,staleTime:60_000});return query}
function Shell(){const me=useMe(),qc=useQueryClient(),nav=useNavigate(),show=useUI(s=>s.show);const [menu,setMenu]=useState(false);const [search,setSearch]=useState('');
 const id=me.data?.id;
 const notifications=useQuery({queryKey:['notifications'],queryFn:()=>api<Notification[]>('/notifications'),enabled:!!id,refetchInterval:60_000});
 const unread=notifications.data?.filter(n=>!n.readAt).length||0;
 useEffect(()=>{if(!id)return;const socket=io(API_ORIGIN||window.location.origin,{withCredentials:true});socket.on('notification',()=>{void qc.invalidateQueries({queryKey:['notifications']});void qc.invalidateQueries({queryKey:['connections']});void qc.invalidateQueries({queryKey:['dashboard']});void qc.invalidateQueries({queryKey:['profile']});});return()=>{socket.disconnect()}},[id,qc]);
 if(me.isPending)return <Loading/>;
 if(me.isError){if(me.error instanceof ApiError&&me.error.status===401)return <Navigate to="/login" replace/>;return <div className="center-screen"><ErrorState message={errorMessage(me.error)} retry={()=>void me.refetch()}/></div>}
 if(!me.data)return <Navigate to="/login" replace/>;
 const user=me.data;
 const logout=async()=>{try{await send('/auth/logout','POST');await qc.cancelQueries();qc.clear();nav('/login',{replace:true})}catch(error){show(errorMessage(error),'error')}};
 function doSearch(e:FormEvent){e.preventDefault();nav('/discover?q='+encodeURIComponent(search.trim()));setMenu(false)}
 return <div className="app-shell"><aside className={'sidebar '+(menu?'sidebar-open':'')}><Link to="/" className="brand light" onClick={()=>setMenu(false)}>{brand}<span>DevConnect</span></Link><nav aria-label="Main navigation">{links.map(({path,label,icon:Icon})=><NavLink key={path} end={path==='/'} to={path} onClick={()=>setMenu(false)}><Icon size={20}/><span>{label}</span>{path==='/notifications'&&unread>0&&<b className="count">{unread}</b>}</NavLink>)}</nav><div className="sidebar-bottom"><NavLink to={'/profile/'+user.username} className="side-profile" onClick={()=>setMenu(false)}><Avatar user={user} size="sm"/><div><strong>{user.name}</strong><span>View my profile</span></div><ArrowUpRight size={16}/></NavLink><button className="logout" onClick={logout}><LogOut size={18}/> Sign out</button></div></aside>{menu&&<button className="nav-overlay" aria-label="Close menu" onClick={()=>setMenu(false)}/>}<div className="workspace"><header className="topbar"><button className="icon-btn mobile-toggle" aria-label="Open menu" onClick={()=>setMenu(true)}><Menu size={24}/></button><form className="global-search" onSubmit={doSearch}><Search size={19}/><input placeholder="Find developers..." aria-label="Find developers" value={search} onChange={e=>setSearch(e.target.value)}/><button className="search-go" type="submit" aria-label="Search developers"><ArrowUpRight size={16}/></button></form><div className="topbar-actions"><Link className="notification-button" to="/notifications" aria-label="Notifications"><Bell size={22}/>{unread>0&&<i/>}</Link><Link to={'/profile/'+user.username} aria-label="My profile"><Avatar user={user} size="sm"/></Link></div></header><main className="content"><Outlet context={user}/></main><nav className="mobile-nav" aria-label="Mobile navigation">{links.slice(0,4).map(({path,label,icon:Icon})=><NavLink end={path==='/'} to={path} key={path}><Icon size={21}/><span>{label==='My network'?'Network':label}</span></NavLink>)}<NavLink to={'/profile/'+user.username}><UserRound size={21}/><span>Profile</span></NavLink></nav></div><Toast/></div>
}
export default function App(){return <Routes><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/register" element={<AuthPage key="register" register/>}/><Route element={<Shell/>}><Route index element={<DashboardPage/>}/><Route path="discover" element={<DiscoverPage/>}/><Route path="profile/:username" element={<ProfilePage/>}/><Route path="network" element={<NetworkPage/>}/><Route path="notifications" element={<NotificationsPage/>}/><Route path="posts" element={<BlogPage/>}/><Route path="posts/new" element={<PostEditor/>}/><Route path="posts/:id/edit" element={<PostEditor/>}/><Route path="posts/:id" element={<PostPage/>}/><Route path="*" element={<Empty title="Page not found" description="This page does not exist." action={<Link className="btn primary" to="/">Go home</Link>}/>}/></Route></Routes>}
