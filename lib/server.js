import {createClient} from '@supabase/supabase-js';
import {dec} from './crypto';
export const V=process.env.META_API_VERSION||'v23.0';
export const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
export async function userFrom(req){const t=(req.headers.get('authorization')||'').replace('Bearer ','');const {data}=await admin.auth.getUser(t);return data?.user||null}
export async function graph(path,token,params={}){const u=new URL(`https://graph.facebook.com/${V}/${path}`);Object.entries({...params,...(token?{access_token:token}:{})}).forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetch(u);const j=await r.json();if(j.error)throw new Error(j.error.message);return j}
export const tokenOf=async(connId)=>{const {data}=await admin.from('meta_connections').select('access_token_enc').eq('id',connId).single();return dec(data.access_token_enc)};
