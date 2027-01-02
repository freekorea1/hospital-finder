// 네트워크 우선, 끊기면 저장해 둔 파일을 사용한다
const CACHE = 'hospital-v2';
// 이전 버전의 큰 데이터 파일은 지운다
self.addEventListener('activate', (e) => e.waitUntil(caches.delete('hospital-v1')));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request)),
  );
});
