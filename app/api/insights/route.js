import {NextResponse} from 'next/server';
import {admin,graph,tokenOf,userFrom} from '@/lib/server';
const pick=(arr,types)=>Number((arr||[]).find(a=>types.includes(a.action_type))?.value||0);
export async function GET(req){
  const u=await userFrom(req);if(!u)return NextResponse.json({error:'No autorizado'},{status:401});
  const q=new URL(req.url).searchParams;
  const {data:acc}=await admin.from('ad_accounts').select('*').eq('id',q.get('account')).eq('user_id',u.id).single();
  if(!acc)return NextResponse.json({error:'Cuenta no encontrada'},{status:404});
  try{
    const t=await tokenOf(acc.connection_id);
    const r=await graph(`act_${acc.meta_account_id}/insights`,t,{fields:'spend,impressions,clicks,ctr,actions,action_values',date_preset:q.get('preset')||'last_7d'});
    const d=r.data[0]||{},T=['purchase','omni_purchase'];
    const gasto=+d.spend||0,compras=pick(d.actions,T),ingresos=pick(d.action_values,T);
    return NextResponse.json({gasto,ingresos,compras,roas:gasto?ingresos/gasto:0,ctr:+d.ctr||0,cpa:compras?gasto/compras:0,moneda:acc.currency});
  }catch(e){return NextResponse.json({error:e.message},{status:502})}
}
