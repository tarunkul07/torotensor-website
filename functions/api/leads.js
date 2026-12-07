// Cloudflare Pages Function. Configure D1, Turnstile and Email Sending before enabling.
const reply = (body,status=200) => new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const ready = env => env.LEADS_ENABLED === 'true' && !!(env.LEADS_DB && env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.CF_ACCOUNT_ID && env.CF_EMAIL_API_TOKEN && env.LEADS_EMAIL_FROM && env.LEADS_EMAIL_TO);
const htmlEscape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const emailValid = value => /^[^\s@<>(),;:"\\]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value);
export const onRequestGet = ({env}) => reply({enabled:!!ready(env),sitekey:ready(env)?env.TURNSTILE_SITE_KEY:null});
async function verifyTurnstile(token,request,env){
  if(typeof token!=='string'||!token||token.length>2048)return false;
  const payload=new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token});
  const ip=request.headers.get('CF-Connecting-IP');if(ip)payload.set('remoteip',ip);
  const res=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:payload,signal:AbortSignal.timeout(10000)});
  const result=await res.json();
  return res.ok&&result.success===true&&result.hostname===new URL(request.url).hostname&&result.action==='enquiry';
}
async function notify(env,lead,id,created){
  const fields=[['Reference',id],['Received (UTC)',created],['Source','ToroTensor.com'],['Name',lead.name],['Email',lead.email],['Company',lead.company||'Not provided'],['Phone',lead.phone||'Not provided'],['Interest',lead.interest||'Not specified']];
  const text=fields.map(([k,v])=>k+': '+v).join('\n')+'\n\nRequirements:\n'+lead.challenge;
  const html='<div style="font:15px/1.6 Arial,sans-serif;color:#17345b;max-width:680px;margin:auto"><div style="background:#0b1f3a;color:white;padding:20px"><strong>TOROTENSOR</strong><br>New business enquiry</div><table style="border-collapse:collapse;width:100%">'+fields.map(([k,v])=>'<tr><th style="text-align:left;padding:10px;border-bottom:1px solid #dfe5ef">'+htmlEscape(k)+'</th><td style="padding:10px;border-bottom:1px solid #dfe5ef">'+htmlEscape(v)+'</td></tr>').join('')+'</table><h3>Business requirements</h3><p style="white-space:pre-wrap">'+htmlEscape(lead.challenge)+'</p></div>';
  const subject='New ToroTensor enquiry | '+(lead.interest||'General AI project').replace(/[\r\n]+/g,' ').slice(0,120);
  const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(env.CF_ACCOUNT_ID)+'/email/sending/send',{method:'POST',headers:{Authorization:'Bearer '+env.CF_EMAIL_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({from:env.LEADS_EMAIL_FROM,to:env.LEADS_EMAIL_TO,reply_to:lead.email,subject,text,html}),signal:AbortSignal.timeout(12000)});
  const result=await res.json();
  if(!res.ok||result.success!==true)throw Error('Email request rejected');
  const data=result.result||{};
  if(!data.message_id||(!data.delivered?.length&&!data.queued?.length))throw Error('Email not accepted for delivery');
  return {status:data.delivered?.length?'delivered':'queued',messageId:data.message_id};
}
export async function onRequestPost({request,env}){
  if(!ready(env))return reply({ok:false,error:'Online submission unavailable'},503);
  const origin=request.headers.get('Origin');
  if(!origin||origin!==new URL(request.url).origin)return reply({ok:false,error:'Invalid origin'},403);
  if(!request.headers.get('Content-Type')?.includes('application/json'))return reply({ok:false,error:'Unsupported content type'},415);
  if(Number(request.headers.get('Content-Length')||0)>24000)return reply({ok:false,error:'Request too large'},413);
  let data;try{const raw=await request.text();if(raw.length>24000)return reply({ok:false,error:'Request too large'},413);data=JSON.parse(raw)}catch{return reply({ok:false,error:'Invalid request'},400)}
  if(!data||typeof data!=='object'||Array.isArray(data)||data.website||data.consent!=='yes')return reply({ok:false,error:'Invalid submission'},400);
  const fields={name:120,email:254,company:180,role:120,phone:40,interest:160,team_size:40,challenge:3000,utm_source:200,utm_medium:200,utm_campaign:200,utm_content:200,utm_term:200};
  const clean={};for(const [key,max] of Object.entries(fields)){const v=data[key]??'';if(typeof v!=='string'||v.length>max)return reply({ok:false,error:'Invalid field'},400);clean[key]=v.trim()}
  if(!clean.name||!clean.challenge||!emailValid(clean.email))return reply({ok:false,error:'Required fields missing'},400);
  try{if(!await verifyTurnstile(data['cf-turnstile-response'],request,env))return reply({ok:false,error:'Verification failed. Please retry.'},400)}catch{return reply({ok:false,error:'Verification unavailable'},503)}
  const id=crypto.randomUUID(),created=new Date().toISOString();
  try{
    await env.LEADS_DB.batch([
      env.LEADS_DB.prepare('INSERT INTO enquiries (id,created_at,name,email,company,role,phone,interest,team_size,challenge,attribution,consent) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,created,clean.name,clean.email,clean.company,clean.role,clean.phone,clean.interest,clean.team_size,clean.challenge,JSON.stringify(Object.fromEntries(Object.entries(clean).filter(([key])=>key.startsWith('utm_')))),1),
      env.LEADS_DB.prepare("INSERT INTO enquiry_notifications (enquiry_id,status,updated_at) VALUES (?,'pending',?)").bind(id,created)
    ]);
  }catch{return reply({ok:false,error:'Online submission unavailable'},503)}
  // A saved lead remains successful even when notification delivery fails.
  let notification={status:'failed',messageId:null};
  try{notification=await notify(env,clean,id,created)}catch{console.error('Lead notification failed',id)}
  try{await env.LEADS_DB.prepare('UPDATE enquiry_notifications SET status=?,message_id=?,updated_at=? WHERE enquiry_id=?').bind(notification.status,notification.messageId,new Date().toISOString(),id).run()}catch{console.error('Notification status update failed',id)}
  return reply({ok:true,reference:id},201);
}
