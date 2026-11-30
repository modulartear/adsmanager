import {NextResponse} from 'next/server';
import {admin,graph} from '@/lib/server';
import {enc,verify} from '@/lib/crypto';
export async function GET(req){
  const q=new URL(req.url).searchParams,home=process.env.APP_URL;
  const st=verify(q.get('state')||'');if(!st||!q.get('code'))return NextResponse.redirect(home+'/?error=state');
  try{
    const app={client_id:process.env.META_APP_ID,client_secret:process.env.META_APP_SECRET};
    const s=await graph('oauth/access_token','',{...app,code:q.get('code'),redirect_uri:home+'/api/meta/callback'});
    const l=await graph('oauth/access_token','',{...app,grant_type:'fb_exchange_token',fb_exchange_token:s.access_token});
    const me=await graph('me',l.access_token,{fields:'id,name'});
    const {data:c,error}=await admin.from('meta_connections').upsert({user_id:st.u,fb_user_id:me.id,fb_name:me.name,access_token_enc:enc(l.access_token),token_expires_at:new Date(Date.now()+(l.expires_in||5184000)*1000).toISOString()},{onConflict:'user_id,fb_user_id'}).select('id').single();
    if(error)throw error;
    const a=await graph('me/adaccounts',l.access_token,{fields:'account_id,name,currency,timezone_name,account_status',limit:100});
    if(a.data.length)await admin.from('ad_accounts').upsert(a.data.map(x=>({user_id:st.u,connection_id:c.id,meta_account_id:x.account_id,name:x.name,currency:x.currency,timezone:x.timezone_name,account_status:x.account_status})),{onConflict:'user_id,meta_account_id'});
    return NextResponse.redirect(home+'/?conectado=1');
  }catch(e){return NextResponse.redirect(home+'/?error='+encodeURIComponent(e.message))}
}
