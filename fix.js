const fs=require('fs');
let lines=fs.readFileSync('public/app.js','utf8').split('\n');
console.log('LINE129:', lines[128]);
lines[128]="  $$('[data-p]', main).forEach((b) => (b.onclick = () => addToCart(catalog.find((p) => p.id == b.dataset.p) || {id: b.dataset.p, name: (b.querySelector('b')||{}).textContent||'منتج', price: Number((b.querySelector('.pr')||{}).textContent)||0, stock: 999, taxRate: 0})));";
fs.writeFileSync('public/app.js', lines.join('\n'));
console.log('patched OK');
