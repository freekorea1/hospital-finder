import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';

bootstrapApplication(App).catch((e) => console.error(e));

// 첫 방문에서 받은 파일도 오프라인용으로 저장한다
addEventListener('load', async () => {
  if (!('serviceWorker' in navigator)) return;
  await navigator.serviceWorker.register('sw.js');
  const cache = await caches.open('hospital-v2');
  const loaded = performance.getEntriesByType('resource').map((r) => r.name);
  const own = [location.href, ...loaded, new URL('data/regions/index.json', document.baseURI).href, new URL('icon.svg', document.baseURI).href];
  await Promise.allSettled([...new Set(own)].filter((u) => u.startsWith(location.origin)).map((u) => cache.add(u)));
});
