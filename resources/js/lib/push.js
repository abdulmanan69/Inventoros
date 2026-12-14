/**
 * Push notifications on this device: the service worker and the browser
 * subscription behind the "Notifications on this device" switch.
 */
import axios from 'axios';

export const pushSupported = () =>
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** An iPhone or iPad only gives push to an app added to the home screen. */
export const needsHomeScreen = () => {
    if (typeof window === 'undefined') {
        return false;
    }
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const installed = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

    return apple && !installed;
};

/** Register the worker. Safe to call on every page load. */
export const registerWorker = async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
        return null;
    }
    try {
        return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    } catch (error) {
        return null;
    }
};

const toBytes = (base64url) => {
    const base64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');

    return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
};

/** 'unsupported' | 'blocked' | 'on' | 'off' */
export const pushState = async () => {
    if (!pushSupported()) {
        return 'unsupported';
    }
    if (Notification.permission === 'denied') {
        return 'blocked';
    }
    const registration = await navigator.serviceWorker.getRegistration('/');
    const subscription = await registration?.pushManager.getSubscription();

    return subscription && Notification.permission === 'granted' ? 'on' : 'off';
};

/** Ask the user, subscribe this device and tell the server. Returns the new state. */
export const enablePush = async () => {
    if (!pushSupported()) {
        return 'unsupported';
    }
    if ((await Notification.requestPermission()) !== 'granted') {
        return Notification.permission === 'denied' ? 'blocked' : 'off';
    }

    await registerWorker();
    const registration = await navigator.serviceWorker.ready;
    const { data } = await axios.get('/push/key');
    const options = { userVisibleOnly: true, applicationServerKey: toBytes(data.key) };

    let subscription;
    try {
        subscription = await registration.pushManager.subscribe(options);
    } catch (error) {
        // Subscribed earlier with a key the server no longer has: start again.
        await (await registration.pushManager.getSubscription())?.unsubscribe();
        subscription = await registration.pushManager.subscribe(options);
    }
    await axios.post('/push/subscribe', { endpoint: subscription.endpoint });
    window.localStorage?.removeItem('push.owner');

    return 'on';
};

export const disablePush = async () => {
    const registration = await navigator.serviceWorker.getRegistration('/');
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
        await axios.post('/push/unsubscribe', { endpoint: subscription.endpoint }).catch(() => {});
        await subscription.unsubscribe();
    }

    return 'off';
};

/**
 * A device that has push on keeps its subscription known to the server,
 * also after the browser renewed it or another user signed in here.
 */
export const syncPush = async (userId) => {
    try {
        if (!userId || (await pushState()) !== 'on') {
            return;
        }
        const registration = await navigator.serviceWorker.getRegistration('/');
        const subscription = await registration?.pushManager.getSubscription();
        const owner = `${userId}|${subscription?.endpoint}`;
        if (subscription && window.localStorage?.getItem('push.owner') !== owner) {
            await axios.post('/push/subscribe', { endpoint: subscription.endpoint });
            window.localStorage?.setItem('push.owner', owner);
        }
    } catch (error) {
        // Not signed in, or offline: the next page load tries again.
    }
};
