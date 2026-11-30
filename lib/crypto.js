import crypto from 'crypto';
const key=()=>Buffer.from(process.env.ENCRYPTION_KEY,'hex');
export const enc=t=>{const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(),iv);const e=Buffer.concat([c.update(t,'utf8'),c.final()]);return [iv,c.getAuthTag(),e].map(b=>b.toString('base64')).join('.')};
export const dec=s=>{const [iv,tag,e]=s.split('.').map(x=>Buffer.from(x,'base64'));const d=crypto.createDecipheriv('aes-256-gcm',key(),iv);d.setAuthTag(tag);return Buffer.concat([d.update(e),d.final()]).toString('utf8')};
const mac=b=>crypto.createHmac('sha256',key()).update(b).digest();
export const sign=p=>{const b=Buffer.from(JSON.stringify(p)).toString('base64url');return b+'.'+mac(b).toString('base64url')};
export const verify=s=>{try{const [b,m]=s.split('.');const a=mac(b),c=Buffer.from(m,'base64url');if(a.length!==c.length||!crypto.timingSafeEqual(a,c))return null;const p=JSON.parse(Buffer.from(b,'base64url'));return p.exp>Date.now()?p:null}catch{return null}};
