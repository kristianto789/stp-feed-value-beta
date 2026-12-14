var VERSION = 'stp-fv-public-bca96a1df2';
var FILES = ["./","app.css","app.js","assets/icon-180.png","assets/icon-192.png","assets/icon-512.png","assets/icon-maskable-512.png","assets/logo-stp.svg","engine/farm.js","i18n/en.js","index.html","manifest.webmanifest","share.js"];
var LAZY = ["assets/logo-stp.png","engine/cashPlan.js","engine/feed-leaflet.js","engine/feedPlan.js","engine/harvestTiming.js","feedcash/ui.js","harvest/ui.js","i18n/hi-more.js","i18n/hi.js","i18n/te-more.js","i18n/te.js","info/ui.js","report/brand.json","report/core.js","report/docx.js","report/files.js","report/fonts/NotoSans-Bold-report.ttf","report/fonts/NotoSans-Regular-report.ttf","report/fonts/OFL.txt","report/pdf.js","report/print.js","report/vendor/qrcodegen.js","result/details.js","team/ui.js"];
var LATER = ["share/image.js"];
function fresh(f) { return new Request(f, { cache: 'reload' }); }
self.addEventListener('install', function (e) {
e.waitUntil(caches.open(VERSION).then(function (c) {
return c.addAll(FILES.map(fresh)).then(function () { return c.addAll(LATER.map(fresh)).catch(function () {}); }).then(function () { return caches.keys(); }).then(function (keys) {
return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.open(k).then(function (o) {
return Promise.all(LAZY.map(function (f) { return o.match(f).then(function (h) { return h && c.add(fresh(f)).catch(function () {}); }); }));
}); }));
});
}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
e.waitUntil(caches.keys().then(function (keys) {
return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
}).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
var nav = e.request.mode === 'navigate';
e.respondWith(caches.open(VERSION).then(function (c) {
return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
var ask = hit || !nav ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : e.request;
var net = fetch(ask).then(function (res) { if (res && res.ok && !res.redirected) c.put(e.request, res.clone()); return res; }).catch(function () { return hit || (nav ? c.match('./') : Response.error()); });
return hit || net;
});
}));
});
