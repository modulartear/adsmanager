import {NextResponse} from 'next/server';
import {userFrom,V} from '@/lib/server';
import {sign} from '@/lib/crypto';
export async function POST(req){
  const u=await userFrom(req);if(!u)return NextResponse.json({error:'No autorizado'},{status:401});
  const state=sign({u:u.id,exp:Date.now()+600000});
  const p=new URLSearchParams({client_id:process.env.META_APP_ID,redirect_uri:process.env.APP_URL+'/api/meta/callback',state,scope:'ads_management,ads_read,business_management'});
  return NextResponse.json({url:`https://www.facebook.com/${V}/dialog/oauth?${p}`});
}
