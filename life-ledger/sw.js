
// 快取版本
const CACHE = 'life-ledger-shell-v1.2';

// 需要離線保存的網站檔案
const FILES = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];

// 安裝 Service Worker，建立新版快取
self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE)
            .then(c => c.addAll(FILES))
            .then(() => self.skipWaiting())
    );
});

// 啟用 Service Worker，刪除舊版快取
self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(k =>
                        k.startsWith('life-ledger-shell-') &&
                        k !== CACHE
                    )
                    .map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

// 網頁資源讀取與離線使用
self.addEventListener('fetch', e => {

    if (
        e.request.method !== 'GET' ||
        new URL(e.request.url).origin !== self.location.origin
    ) return;

    e.respondWith(
        caches.match(e.request)
            .then(r => r || fetch(e.request)
                .catch(() =>
                    e.request.mode === 'navigate'
                        ? caches.match('./index.html')
                        : Response.error()
                )
            )
    );

});
