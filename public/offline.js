const OFF_KEY='dokkan_offline_sales';
const getQ=()=>{try{return JSON.parse(localStorage.getItem(OFF_KEY)||'[]')}catch{return[]}};
const setQ=q=>localStorage.setItem(OFF_KEY,JSON.stringify(q));
const origFetch=window.fetch;
async function syncOffline(){
  if(!navigator.onLine) return;
  let q=getQ(); if(!q.length) return;
  const rest=[];
  for(const it of q){
    try{ const r=await origFetch('/api/sales',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(it.body)}); if(!r.ok) throw new Error('sync fail'); }
    catch{ rest.push(it); }
  }
  setQ(rest);
  if(q.length!==rest.length && window.showToast) showToast('تم رفع '+(q.length-rest.length)+' بيع اوفلاين ✅');
}
window.fetch=async function(url,opts={}){
  const u=String(url||''); const method=(opts.method||'GET').toUpperCase();
  // 1) البيع اوفلاين
  if(u.includes('/api/sales') && method==='POST'){
    try{ const r=await origFetch(url,opts); if(!r.ok) throw new Error('net'); return r; }
    catch(e){
      let body={}; try{ body=JSON.parse(opts.body||'{}'); }catch{}
      const q=getQ(); q.push({body:body,at:Date.now()}); setQ(q);
      if(window.showToast) showToast('مفيش نت - اتحفظ البيع اوفلاين ('+q.length+')');
      const payBtn=document.getElementById('pay'); let tot=0; if(payBtn){ const m=payBtn.textContent.replace(/[^0-9.]/g,''); tot=Number(m)||0; }
      const totalQty=(body.items||[]).reduce((s,x)=>s+(x.qty||0),0)||1;
      const items=(body.items||[]).map(it=>({name:'منتج',qty:it.qty,price:Math.round(tot/totalQty)}));
      const fake={sale:{no:999999,at:new Date().toISOString(),items:items,total:tot,discount:body.discount||0,tax:0,method:body.method||'cash',paid:tot,change:0,customer:body.customer||'',offline:true}};
      return new Response(JSON.stringify(fake),{headers:{'Content-Type':'application/json'}});
    }
  }
  // 2) اي GET اوفلاين - رجع اخر نسخة محفوظة
  if(u.includes('/api/') && method==='GET'){
    try{ const r=await origFetch(url,opts); if(!r.ok) throw new Error('net'); const txt=await r.text(); try{ localStorage.setItem('dokkan_cache_'+u,txt); }catch{} return new Response(txt,{headers:{'Content-Type':'application/json'}}); }
    catch(e){
      const cached=localStorage.getItem('dokkan_cache_'+u);
      if(cached) return new Response(cached,{headers:{'Content-Type':'application/json'}});
      throw e;
    }
  }
  return origFetch(url,opts);
};
window.addEventListener('online',syncOffline);
setInterval(syncOffline,30000);
setTimeout(syncOffline,3000);
if('serviceWorker' in navigator){ navigator.serviceWorker.register('/sw.js').catch(()=>{}); }
