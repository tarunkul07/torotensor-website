// Cloudflare Pages Function. Enable only after configuring LEADS_DB and applying the schema.
const reply = (body, status=200) => new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequestPost({request, env}) {
  if (!env.LEADS_DB || env.LEADS_ENABLED !== 'true') return reply({ok:false,error:'Online submission unavailable'},503);
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin) return reply({ok:false,error:'Invalid origin'},403);
  if (!request.headers.get('Content-Type')?.includes('application/json')) return reply({ok:false,error:'Unsupported content type'},415);
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 24000) return reply({ok:false,error:'Request too large'},413);
  let data;
  try { const raw = await request.text(); if(raw.length > 24000) return reply({ok:false,error:'Request too large'},413); data=JSON.parse(raw); } catch {return reply({ok:false,error:'Invalid request'},400);}
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.website || data.consent !== 'yes') return reply({ok:false,error:'Invalid submission'},400);
  const fields={name:120,email:254,company:180,role:120,phone:40,interest:160,team_size:40,challenge:3000,utm_source:200,utm_medium:200,utm_campaign:200,utm_content:200,utm_term:200};
  const clean={};
  for(const [key,max] of Object.entries(fields)){ const v=data[key]??''; if(typeof v!=='string'||v.length>max) return reply({ok:false,error:'Invalid field'},400); clean[key]=v.trim(); }
  if(!clean.name||!clean.company||!clean.interest||!clean.challenge||!/^\S+@\S+\.\S+$/.test(clean.email)) return reply({ok:false,error:'Required fields missing'},400);
  const id=crypto.randomUUID();
  try {
    await env.LEADS_DB.prepare('INSERT INTO enquiries (id, created_at, name, email, company, role, phone, interest, team_size, challenge, attribution, consent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id,new Date().toISOString(),clean.name,clean.email,clean.company,clean.role,clean.phone,clean.interest,clean.team_size,clean.challenge,JSON.stringify(Object.fromEntries(Object.entries(clean).filter(([key])=>key.startsWith('utm_')))),1).run();
    return reply({ok:true,reference:id},201);
  } catch { return reply({ok:false,error:'Online submission unavailable'},503); }
}
export const onRequestGet = () => reply({ok:false,error:'Method not allowed'},405);
