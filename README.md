# Portal Teknologi Automotif KVAS

Portal bahan PdP Teknologi Automotif, Kolej Vokasional Alor Setar. Aplikasi web yang boleh dipasang (PWA).

## Terbitkan
1. Cipta repo **portal-automotif-kvas** dan muat naik semua fail ini terus ke dalamnya (bukan dalam subfolder).
2. Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.

## Kongsi bahan antara pensyarah
Tampal Web app URL Google Apps Script ke dalam `API_URL` di `config.js`. Sesiapa boleh melihat bahan; hanya admin yang log masuk boleh mengubahnya. Jika dibiarkan kosong, bahan disimpan pada peranti masing-masing sahaja.

**Jangan muat naik `Code.gs` ke repo ini.** Fail itu mengandungi kata laluan admin.

## Pengasingan daripada aplikasi lain
- Skop aplikasi dan service worker: folder repo ini sahaja.
- Cache: awalan `portal-automotif-`. IndexedDB: `portal-automotif`. localStorage: awalan `portal-automotif.`.
