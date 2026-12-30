// Service worker Portal Teknologi Automotif KVAS.
// Skopnya folder repo ini sahaja. Ia tidak menyentuh cache atau permintaan aplikasi lain di github.io.
const AWALAN = 'portal-automotif-', CACHE = AWALAN + 'v1', SKOP = self.registration.scope;
const FAIL = ['./', 'config.js', 'simpanan.js', 'manifest.webmanifest', 'logo-lebar.webp', 'logo-luas.webp', 'logo-tegak.webp', 'logo-telefon.webp', 'ikon-192.png', 'tema-dmd1133.webp', 'tema-dmd1213.webp', 'tema-dmd1223.webp', 'tema-dmd1243.webp', 'tema-dmd2013.webp', 'tema-dmd2052.webp', 'tema-dmd2122.webp', 'tema-dmd2233.webp', 'tema-dmd3052.webp', 'tema-dmd3073.webp', 'tema-dmd3143.webp', 'tema-dmd3163.webp', 'tema-dmd3213.webp', 'tema-dmd4054.webp', 'tema-dmd4073.webp', 'tema-dmd4113.webp', 'tema-dmd4163.webp', 'tema-dmd4223.webp', 'tema-s1.webp', 'tema-s2.webp', 'tema-s3.webp', 'tema-s4.webp', 'nyala-lebar.webp', 'nyala-luas.webp', 'nyala-tegak.webp', 'nyala-telefon.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(AWALAN) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = e.request.url, fon = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
  if (e.request.method !== 'GET' || !(u.startsWith(SKOP) || fon)) return;
  const utama = u.split(/[?#]/)[0] === SKOP || u.split(/[?#]/)[0] === SKOP + 'index.html', kunci = utama ? SKOP : e.request;
  const simpan = r => { if (r.ok || r.type === 'opaque') { const s = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(kunci, s))); } return r; };
  const ada = () => caches.match(kunci, { cacheName: CACHE, ignoreSearch: !fon });
  // Fon: salinan dahulu. Fail portal: rangkaian dahulu supaya kemas kini terus kelihatan, salinan jika luar talian.
  e.respondWith(fon ? ada().then(r => r || fetch(e.request).then(simpan))
    : fetch(e.request, e.request.mode === 'navigate' ? {} : { cache: 'no-cache' }).then(simpan).catch(() => ada().then(r => r || Response.error())));
});
