'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const card={background:'#0e0b1a',border:'1px solid #221c38',borderRadius:12,padding:14};
const btn={background:'linear-gradient(90deg,#a855f7,#d946ef)',border:0,color:'#fff',padding:'9px 14px',borderRadius:8,cursor:'pointer',fontWeight:600};
const inp={background:'#07050f',border:'1px solid #221c38',color:'#ece8f8',borderRadius:8,padding:9,width:'100%',marginBottom:8,boxSizing:'border-box'};
export default function Home(){
  const [s,setS]=useState(null),[em,setEm]=useState(''),[pw,setPw]=useState(''),[msg,setMsg]=useState('');
  const [accs,setAccs]=useState([]),[acc,setAcc]=useState(''),[pre,setPre]=useState('last_7d'),[m,setM]=useState(null);
  useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const {data:l}=sb.auth.onAuthStateChange((_,x)=>setS(x));return()=>l.subscription.unsubscribe()},[]);
  useEffect(()=>{if(!s)return;sb.from('ad_accounts').select('id,name,currency').then(({data})=>{setAccs(data||[]);if(data?.length)setAcc(data[0].id)})},[s]);
  useEffect(()=>{if(!acc||!s)return;setM(null);fetch(`/api/insights?account=${acc}&preset=${pre}`,{headers:{authorization:'Bearer '+s.access_token}}).then(r=>r.json()).then(setM)},[acc,pre,s]);
  const auth=async up=>{const {error}=up?await sb.auth.signUp({email:em,password:pw}):await sb.auth.signInWithPassword({email:em,password:pw});setMsg(error?error.message:up?'Revisá tu correo para confirmar la cuenta':'')};
  const conectar=async()=>{const r=await fetch('/api/meta/login',{method:'POST',headers:{authorization:'Bearer '+s.access_token}});const j=await r.json();if(j.url)location.href=j.url;else setMsg(j.error)};
  if(!s)return <div style={{maxWidth:340,margin:'12vh auto'}}><h2>Metamize</h2><div style={card}><input style={inp} placeholder="Correo" value={em} onChange={e=>setEm(e.target.value)}/><input style={inp} type="password" placeholder="Contraseña" value={pw} onChange={e=>setPw(e.target.value)}/><button style={{...btn,width:'100%'}} onClick={()=>auth(false)}>Iniciar sesión</button><p style={{textAlign:'center',color:'#8a82a8',cursor:'pointer'}} onClick={()=>auth(true)}>Crear cuenta</p><p>{msg}</p></div></div>;
  const $=n=>(m?.moneda||'')+' '+(n||0).toLocaleString('es-AR',{maximumFractionDigits:2});
  const K=m&&!m.error?[['Gasto total',$(m.gasto)],['Ingresos',$(m.ingresos)],['ROAS',m.roas.toFixed(2)],['Compras',m.compras],['CTR',m.ctr.toFixed(2)+'%'],['CPA',$(m.cpa)]]:[];
  return <div style={{maxWidth:1000,margin:'0 auto',padding:24}}>
    <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}><h2 style={{margin:0}}>Dashboard</h2><span><button style={btn} onClick={conectar}>Conectar con Meta</button> <button style={{...btn,background:'#221c38'}} onClick={()=>sb.auth.signOut()}>Cerrar sesión</button></span></div>
    {!accs.length?<div style={card}>Todavía no hay cuentas publicitarias. Tocá “Conectar con Meta”.</div>:<>
      <div style={{display:'flex',gap:8,marginBottom:14}}><select style={{...inp,width:260,margin:0}} value={acc} onChange={e=>setAcc(e.target.value)}>{accs.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      <select style={{...inp,width:170,margin:0}} value={pre} onChange={e=>setPre(e.target.value)}>{[['today','Hoy'],['yesterday','Ayer'],['last_7d','Últimos 7 días'],['last_30d','Últimos 30 días']].map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></div>
      {m?.error&&<div style={{...card,color:'#ef4444'}}>{m.error}</div>}{!m&&<div style={card}>Cargando…</div>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12}}>{K.map(([k,v])=><div key={k} style={card}><div style={{color:'#8a82a8',fontSize:12}}>{k}</div><div style={{fontSize:24,fontWeight:700}}>{v}</div></div>)}</div></>}
    <p style={{color:'#8a82a8'}}>{msg}</p></div>;
}
