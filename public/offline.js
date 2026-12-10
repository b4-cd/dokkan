const OFF_KEY='dokkan_offline_sales';
const getQ=()=>{try{return JSON.parse(localStorage.getItem(OFF_KEY)||'[]')}catch{return[]}};
const setQ=q=>localStorage.setItem(OFF_KEY,JSON.stringify(q));
const origApi=window.api;
async function syncOffline(){
  if(!navigator.onLine) return;
  let q=getQ(); if(!q.length) return;
  const rest=[];
  for(const it of q){
    try{ await origApi('/api/sales',{method:'POST',body:it.body}); }
    catch{ rest.push(it); }
  }
  setQ(rest);
  if(q.length!==rest.length && window.toast) toast('تم رفع '+(q.length-rest.length)+' بيع اوفلاين ✅');
}
window.api=async function(p,opts={}){
  if(p==='/api/sales' && (opts.method||'GET')==='POST'){
    try{ return await origApi(p,opts); }
    catch(e){
      const q=getQ(); q.push({body:opts.body,at:Date.now()}); setQ(q);
      if(window.toast) toast('مفيش نت - اتحفظ البيع اوفلاين ('+q.length+')');
      const items=(opts.body.items||[]).map(it=>({id:it.id,qty:it.qty,price:it.price,name:it.name||'منتج'}));
      const total=items.reduce((s,x)=>s+x.price*x.qty,0);
      return {sale:{no:'OFF-'+String(Date.now()).slice(-5),total:total,items:items,created_at:new Date().toISOString(),offline:true}};
    }
  }
  return origApi(p,opts);
};
window.addEventListener('online',syncOffline);
setInterval(syncOffline,30000);
setTimeout(syncOffline,3000);
