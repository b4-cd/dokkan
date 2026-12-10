const OFF_KEY='dokkan_offline_sales';
const getQ=()=>{try{return JSON.parse(localStorage.getItem(OFF_KEY)||'[]')}catch{return[]}};
const setQ=q=>localStorage.setItem(OFF_KEY,JSON.stringify(q));
const origFetch=window.fetch;
const origApi=window.api;
async function syncOffline(){
  if(!navigator.onLine) return;
  let q=getQ(); if(!q.length) return;
  const rest=[];
  for(const it of q){
    try{ const r=await origFetch('/api/sales',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(it.body)}); if(!r.ok) throw new Error('sync fail'); }
    catch{ rest.push(it); }
  }
  setQ(rest);
  if(q.length!==rest.length && window.toast) toast('تم رفع '+(q.length-rest.length)+' بيع اوفلاين ✅');
}
window.fetch=async function(url,opts={}){
  const u=String(url||'');
  if(u.includes('/api/sales') && (opts.method||'GET')==='POST'){
    try{ const r=await origFetch(url,opts); if(!r.ok) throw new Error('net'); return r; }
    catch(e){
      let body={}; try{ body=JSON.parse(opts.body||'{}'); }catch{}
      const q=getQ(); q.push({body:body,at:Date.now()}); setQ(q);
      if(window.toast) toast('مفيش نت - اتحفظ البيع اوفلاين ('+q.length+')');
      const payBtn=document.getElementById('pay'); let tot=0; if(payBtn){ const m=payBtn.textContent.replace(/[^0-9.]/g,''); tot=Number(m)||0; }
      const items=(body.items||[]).map(it=>({name:'منتج',qty:it.qty,price:it.qty?Math.round(tot/(body.items||[]).reduce((s,x)=>s+x.qty,0)):0}));
      const fake={sale:{no:999999,at:new Date().toISOString(),items:items,total:tot,discount:body.discount||0,tax:0,method:body.method||'cash',paid:tot,change:0,customer:body.customer||'',offline:true}};
      return new Response(JSON.stringify(fake),{headers:{'Content-Type':'application/json'}});
    }
  }
  return origFetch(url,opts);
};
window.addEventListener('online',syncOffline);
setInterval(syncOffline,30000);
setTimeout(syncOffline,3000);
