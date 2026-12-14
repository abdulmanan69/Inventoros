/*
 * Service worker: push notifications only.
 *
 * Pages are never cached here. Everything in the app sits behind the
 * sign-in and changes by the minute, so a cached copy would be wrong.
 *
 * A push carries no text. It only wakes this worker, which then asks the
 * server, with the user's own session, for the newest unread notification.
 */
const ICON = '/images/brand/icon-192.png';
const FALLBACK = { title: 'New notification', body: 'Open the app to read it.', url: '/notifications', tag: 'app-notification' };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
    event.waitUntil((async () => {
        let shown = FALLBACK;
        try {
            const response = await fetch('/push/latest', { credentials: 'same-origin', headers: { Accept: 'application/json' }, cache: 'no-store' });
            if (response.ok) {
                const latest = await response.json();
                if (latest && latest.title) {
                    const more = latest.count > 1 ? `\n(+${latest.count - 1} more unread)` : '';
                    shown = { title: latest.title, body: `${latest.body || ''}${more}`, url: latest.url || FALLBACK.url, tag: `notification-${latest.id}` };
                }
            }
        } catch (error) {
            // Signed out or offline: the plain notice still tells them to look.
        }
        // A push must always show something, or the browser withdraws the permission.
        await self.registration.showNotification(shown.title, {
            body: shown.body, icon: ICON, badge: ICON, tag: shown.tag, renotify: true, data: { url: shown.url },
        });
    })());
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const target = new URL(event.notification.data?.url || FALLBACK.url, self.location.origin);
    // Only ever open this app, whatever the notification said.
    const url = target.origin === self.location.origin ? target.href : new URL(FALLBACK.url, self.location.origin).href;
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of windows) {
            if ('focus' in client) {
                await client.focus();
                if ('navigate' in client) {
                    await client.navigate(url).catch(() => {});
                }
                return;
            }
        }
        await self.clients.openWindow(url);
    })());
});
