/* Service Worker：接收 Web Push，点通知打开控制网页 */
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: '智能灌溉提醒', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || '智能灌溉提醒';
  const options = {
    body: data.body || '土壤湿度异常，请打开控制台查看。',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: data.tag || 'irrigation-alert',
    renotify: true,
    data: { url: data.url || './index.html' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
