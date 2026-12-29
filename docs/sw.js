const BASE="/daylight/";
const PREFIX="daylight-%2Fdaylight%2F-";
const CACHE="daylight-%2Fdaylight%2F-1798571773599";
const FILES=["/daylight/","/daylight/assets/Journey-CACMvn9X.js","/daylight/assets/Journey-DgF1WKdV.css","/daylight/assets/MotionBurst-Czl1mDGb.css","/daylight/assets/MotionBurst-Do7iDE0q.js","/daylight/assets/OnboardingIntro-D_vwZTIt.js","/daylight/assets/OnboardingIntro-n7bPWfy2.css","/daylight/assets/index-C4hCcHP-.css","/daylight/assets/index-pySLeXey.js","/daylight/fonts/dm-sans-400.ttf","/daylight/fonts/dm-sans-500.ttf","/daylight/fonts/dm-sans-600.ttf","/daylight/fonts/dm-sans-700.ttf","/daylight/fonts/manrope-400.ttf","/daylight/fonts/manrope-500.ttf","/daylight/fonts/manrope-600.ttf","/daylight/fonts/manrope-700.ttf","/daylight/fonts/manrope-800.ttf","/daylight/icon-192.png","/daylight/icon-512.png","/daylight/icon.svg","/daylight/images/architecture.jpg","/daylight/images/books.jpg","/daylight/images/coast.jpg","/daylight/images/daisies.jpg","/daylight/images/desk.jpg","/daylight/images/focus-sculpture.jpg","/daylight/images/forest.jpg","/daylight/images/mindful-morning.jpg","/daylight/images/moment-blossom.jpg","/daylight/images/moment-dusk.jpg","/daylight/images/moment-honey.jpg","/daylight/images/moment-midnight.jpg","/daylight/images/moment-sage.jpg","/daylight/images/moment-sunshine.jpg","/daylight/images/onboard-momentum.jpg","/daylight/images/onboard-space.jpg","/daylight/images/project-creative.jpg","/daylight/images/project-learning.jpg","/daylight/images/project-personal.jpg","/daylight/images/project-travel.jpg","/daylight/images/project-wellbeing.jpg","/daylight/images/project-work.jpg","/daylight/images/rituals-hero.jpg","/daylight/images/slow-moments.jpg","/daylight/images/studio.jpg","/daylight/index.html","/daylight/manifest.webmanifest"];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(BASE)) return;
  if(event.request.mode==='navigate') {
    event.respondWith(fetch(event.request).then(response=>{
      if(response.ok) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(BASE,copy)); }
      return response;
    }).catch(()=>caches.match(BASE)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response.ok) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(event.request,copy)); }
    return response;
  })));
});
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (error) { data = {}; }
  const title = typeof data.title === 'string' && data.title ? data.title : 'Daylight';
  const body = typeof data.body === 'string' && data.body ? data.body : 'A calm moment for you.';
  event.waitUntil(self.registration.showNotification(title, { body, icon: BASE + 'icon-192.png', badge: BASE + 'icon-192.png', tag: 'daylight-reminder', data: { url: BASE } }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(BASE, self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(client => client.url.startsWith(new URL(BASE, self.location.origin).href));
    if (open) return open.focus();
    return self.clients.openWindow(target);
  }));
});