import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL||'http://localhost:5000/api'});
api.interceptors.request.use(c=>{const token=localStorage.getItem('token');if(token)c.headers.Authorization='Bearer '+token;return c;});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401&&!e.config.url.includes('/auth/login')){localStorage.removeItem('token');location.href='/login';}return Promise.reject(e);});
export const error=(e:any)=>e.response?.data?.message||e.message;
export async function download(path:string,name:string,params?:any){const r=await api.get(path,{params,responseType:'blob'});const url=URL.createObjectURL(r.data);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
