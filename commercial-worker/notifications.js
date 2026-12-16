export const SENDER_ADDRESS='notificaciones@relnets.com';
export async function notifyPending(env,limit=5){
 const recipient=typeof env.NOTIFICATION_TO==='string'?env.NOTIFICATION_TO.trim().toLowerCase():'';
 if(!env.SALES_EMAIL||!recipient||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))return;
 const now=Math.floor(Date.now()/1000);
 // An interrupted delivery has an unknown outcome; never automatically resend it.
 await env.DB.prepare("UPDATE request_notifications SET status='failed',last_error='delivery_unknown',updated_at=? WHERE status='sending' AND updated_at<?").bind(now,now-900).run();
 const rows=await env.DB.prepare("SELECT request_id FROM request_notifications WHERE status='pending' AND next_attempt<=? ORDER BY next_attempt LIMIT ?").bind(now,limit).all();
 for(const {request_id:id} of rows.results){
  const claim=await env.DB.prepare("UPDATE request_notifications SET status='sending',attempts=attempts+1,updated_at=? WHERE request_id=? AND status='pending'").bind(now,id).run();
  if(!claim.meta.changes)continue;
  let sent;
  try{
   // The email is intentionally only an alert; private customer data stays in D1.
   sent=await env.SALES_EMAIL.send({from:SENDER_ADDRESS,to:recipient,subject:'Nueva solicitud RelNets · '+id,text:'Se registró una nueva solicitud comercial.\nReferencia: '+id+'\nConsulta el expediente en https://relnets.com/gestion-comercial'});
  }catch(e){
   const code=typeof e?.code==='string'&&/^E_[A-Z_]{1,60}$/.test(e.code)?e.code:'delivery_unknown';
   const retry=['E_RATE_LIMIT_EXCEEDED','E_DAILY_LIMIT_EXCEEDED','E_EMAIL_SENDING_NOT_READY'].includes(code);
   const row=await env.DB.prepare('SELECT attempts FROM request_notifications WHERE request_id=?').bind(id).first();
   const pending=retry&&row.attempts<5;
   await env.DB.prepare("UPDATE request_notifications SET status=?,last_error=?,next_attempt=?,updated_at=? WHERE request_id=? AND status='sending'").bind(pending?'pending':'failed',code,now+Math.min(86400,300*2**row.attempts),now,id).run();
   continue;
  }
  await env.DB.prepare("UPDATE request_notifications SET status='sent',provider_id=?,last_error=NULL,updated_at=? WHERE request_id=? AND status='sending'").bind(String(sent?.messageId||'').slice(0,250),now,id).run();
 }
}
