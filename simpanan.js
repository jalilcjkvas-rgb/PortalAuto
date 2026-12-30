// Simpanan portal. Ada API_URL dalam config.js: bahan dikongsi melalui Google Drive (Apps Script). Tiada: bahan disimpan pada peranti ini sahaja.
// Semua nama simpanan berawalan "portal-automotif" supaya tidak bercampur dengan aplikasi lain di github.io yang sama.
(()=>{
const NAMA='portal-automotif',el=i=>document.getElementById(i),URL_API=(window.PORTAL_AUTOMOTIF||{}).API_URL?.trim()||'',KONGSI=/^https:\/\/script\.google\.com\/.+\/exec$/.test(URL_API);
// IndexedDB
let idb;const bukaDb=()=>idb??=new Promise((ok,no)=>{const r=indexedDB.open(NAMA,1);r.onupgradeneeded=()=>{r.result.createObjectStore('rekod');r.result.createObjectStore('fail')};r.onsuccess=()=>ok(r.result);r.onerror=()=>{idb=null;no(r.error)}});
const kerja=async(stor,mod,f)=>{const d=await bukaDb();return new Promise((ok,no)=>{const t=d.transaction(stor,mod),r=f(t.objectStore(stor));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
const baca=(s,k)=>kerja(s,'readonly',o=>o.get(k)),tulis=(s,k,v)=>kerja(s,'readwrite',o=>o.put(v,k)),buang=(s,k)=>kerja(s,'readwrite',o=>o.delete(k));
// Apps Script: text/plain supaya pelayar tidak menghantar semakan awal CORS yang tidak disokong Apps Script
const g=async(f,...a)=>{const r=await fetch(URL_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({f,a}),credentials:'omit',redirect:'follow'});const j=await r.json();if(!j.ok)throw Object.assign(new Error(j.ralat),{pelayan:true});return j.hasil};
let kod='',st={fail:{},folder:{}},sibuk=0,sedia=false;const subs={};
const snap=c=>({metadata:{fromCache:false},docs:Object.entries(st[c]||{}).map(([id,d])=>({id,data:()=>d}))}),beri=c=>(subs[c]||[]).forEach(f=>f(snap(c))),salin=x=>JSON.parse(JSON.stringify(x));
const cermin=()=>tulis('rekod',KONGSI?'salinan':'data',salin(st));
const ubah=async(p,jauh,laku)=>{const[c,i]=p.split('/');sibuk++;try{if(KONGSI){await jauh();laku(c,i);cermin().catch(()=>{})}else{const d=await baca('rekod','data');if(d)st={...st,...d};const lama=salin(st);laku(c,i);try{await cermin()}catch(e){st=lama;throw e}}beri(c)}finally{sibuk--}};
const db={collection:c=>({onSnapshot:f=>{(subs[c]??=[]).push(f);setTimeout(()=>f(snap(c)))}}),
 doc:p=>({set:d=>{d=salin(d);return ubah(p,()=>g('apiSimpan',kod,p,d),(c,i)=>{(st[c]??={})[i]=d})},delete:()=>ubah(p,()=>g('apiPadam',kod,p),(c,i)=>{delete st[c][i]})})};
const b64=x=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(x)});
// fail pada peranti: setiap fail mendapat alamat blob semasa halaman dibuka
const alamat=new Map(),namaF=new Map(),daftar=(id,f)=>{const u=URL.createObjectURL(f.isi);alamat.set(id,u);namaF.set(u,f.nama)};
const assets=KONGSI?{upload:async(x,o)=>g('apiMuatNaik',kod,x.name,o.type,await b64(x)),delete:id=>g('apiPadamFail',kod,id)}
 :{upload:async(x,o)=>{const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),f={nama:x.name,isi:new Blob([x],{type:o.type})};navigator.storage?.persist?.().catch(()=>{});try{await tulis('fail',id,f)}catch{throw Object.assign(new Error('penuh'),{code:'quota_or_state'})}daftar(id,f);return{id,sizeBytes:x.size}},delete:async id=>{await buang('fail',id);URL.revokeObjectURL(alamat.get(id));alamat.delete(id)}};
window.portalKongsi=KONGSI;window.portalPautan=id=>KONGSI?'https://drive.google.com/file/d/'+id+'/view':alamat.get(id)||'';
if(KONGSI){
 const gid=b=>b.asset||(String(b.url||'').match(/^https:\/\/(?:drive|docs)\.google\.com\/(?:[^?#]*\/d\/|[^#]*[?&]id=)([\w-]{15,})/)||[])[1]||'',yt=b=>(String(b.url||'').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)||[])[1]||'';
 window.portalLakaran={kecil:b=>gid(b)?'https://drive.google.com/thumbnail?id='+gid(b)+'&sz=w600':yt(b)?'https://i.ytimg.com/vi/'+yt(b)+'/hqdefault.jpg':'',
  sandar:async b=>b.asset?g('apiKecil',b.asset):'',
  papar:b=>{const i=gid(b);if(!i)return'';const m=String(b.url||'').match(/^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\//);return!b.asset&&/^https:\/\/docs\.google\.com\//.test(b.url)?(m?'https://docs.google.com/'+m[1]+'/d/'+i+'/preview':''):'https://drive.google.com/file/d/'+i+'/preview'}};
 // pelayan menyemak kata laluan admin bagi setiap perubahan
 window.portalAdmin={semak:async k=>{try{await g('apiMasuk',k);kod=k;return true}catch(e){if(/KOD_SALAH/.test(e.message))return false;throw e}}};
}else{
 // tiada perkongsian: bahan milik peranti ini, jadi tiada log masuk
 window.portalAdmin={semak:async()=>true,sendiri:true};document.documentElement.classList.add('sendiri');
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="blob:"]'),n=a&&namaF.get(a.getAttribute('href'));if(!n||a.dataset.p||/\.(pdf|png|jpe?g|gif|webp|mp4|webm|txt|csv|md|mp3)$/i.test(n))return;a.download=n},true);
}
let mula;const siap=new Promise(r=>mula=r);window.portalSiap=siap;
window.claude={use:async n=>{await siap;return n==='db'?db:n==='assets'?assets:null}};
const luar=v=>{const l=el('luar');if(l)l.hidden=!v};
const segar=async()=>{if(!KONGSI||!sedia||sibuk||document.hidden)return;const s0=JSON.stringify(st);try{const n=await g('apiMuat');if(sibuk||JSON.stringify(st)!==s0)return;let ada=0;for(const c in n){const beza=JSON.stringify(n[c])!==JSON.stringify(st[c]);st[c]=n[c];if(beza){ada=1;beri(c)}}luar(false);if(ada)cermin().catch(()=>{})}catch(e){if(!e.pelayan)luar(true)}};
setInterval(segar,30000);document.addEventListener('visibilitychange',segar);addEventListener('online',segar);addEventListener('offline',()=>{if(KONGSI)luar(true)});
document.addEventListener('DOMContentLoaded',async()=>{
 if(!KONGSI){try{const d=await baca('rekod','data');if(d)st={...st,...d};const k=await kerja('fail','readonly',o=>o.getAllKeys()),v=await kerja('fail','readonly',o=>o.getAll());k.forEach((id,i)=>daftar(id,v[i]))}catch{}sedia=true;mula();return}
 for(;;){try{st=await g('apiMuat');cermin().catch(()=>{});luar(false);break}catch{const c=await baca('rekod','salinan').catch(()=>null);if(c){st=c;luar(true);break}await new Promise(r=>setTimeout(r,4000))}}sedia=true;mula()});
// pemasangan
let tawar;const dipasang=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=()=>/iPhone|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();tawar=e;if(!dipasang())el('pasang').hidden=false});
addEventListener('appinstalled',()=>{tawar=null;el('pasang').hidden=true});
document.addEventListener('DOMContentLoaded',()=>{if(ios()&&!dipasang())el('pasang').hidden=false;el('pasangX').onclick=()=>el('pasangD').close();
 el('pasang').onclick=async()=>{if(tawar){tawar.prompt();await tawar.userChoice;tawar=null;el('pasang').hidden=true}else el('pasangD').showModal()}});
// skop "./" mengehadkan service worker kepada folder repo ini sahaja
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
})();
