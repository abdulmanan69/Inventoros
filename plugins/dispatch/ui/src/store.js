// Shared state and helpers for every Dispatch screen.
import { reactive } from 'vue';

export const store = reactive({
    dataUrl: '',
    actionUrl: '',
    currency: 'USD',
    organization: '',
    riders: [],
    vehicles: [],
    users: [],
    can: { manage: false, deliver: false },
    // Whether the Accounts plugin posts rider balances to the books.
    accounts: false,
    today: new Date().toISOString().slice(0, 10),
    ready: false,
});

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');

async function request(method, url, body) {
    try {
        const token = csrf();
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...(body ? { 'Content-Type': 'application/json' } : {}),
                ...(method !== 'GET' ? { 'X-CSRF-TOKEN': token, 'X-XSRF-TOKEN': token } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
            const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
            const fallback = response.status === 403
                ? 'You do not have permission to do this.'
                : 'That did not go through. Check the connection and try again.';
            return { ok: false, error: first || data?.message || fallback };
        }
        return { ok: true, data };
    } catch {
        return { ok: false, error: 'That did not go through. Check the connection and try again.' };
    }
}

export function get(path, params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            query.set(key, value);
        }
    });
    const suffix = query.toString();
    return request('GET', `${store.dataUrl}/${path}${suffix ? `?${suffix}` : ''}`);
}

export function post(path, body = {}) {
    return request('POST', `${store.actionUrl}/${path}`, body);
}

export async function loadBoot() {
    const result = await get('boot');
    if (result.ok) {
        store.riders = result.data.riders;
        store.vehicles = result.data.vehicles;
        store.users = result.data.users || [];
        store.can = result.data.can;
        store.accounts = !!result.data.accounts;
        store.today = result.data.today;
        store.ready = true;
    }
    return result;
}

export function money(value) {
    const number = Number(value || 0);
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: store.currency }).format(number);
    } catch {
        return number.toFixed(2);
    }
}

export const RUN_STATUS = { open: 'Loading', out: 'Out for delivery', settled: 'Settled', cancelled: 'Cancelled' };
export const RUN_BADGE = { open: 'dsp-badge-open', out: 'dsp-badge-out', settled: 'dsp-badge-good', cancelled: 'dsp-badge-bad' };
export const STOP_STATUS = { pending: 'To deliver', delivered: 'Delivered', failed: 'Not delivered', returned: 'Returned' };
export const STOP_BADGE = { pending: 'dsp-badge-out', delivered: 'dsp-badge-good', failed: 'dsp-badge-bad', returned: 'dsp-badge-bad' };

// The app's own confirm box (a promise). An older app without it falls back
// to the browser's.
export function confirmBox(message, options = { danger: true }) {
    const dialogs = window.Inventoros?.dialogs;

    return dialogs ? dialogs.confirm(message, options) : Promise.resolve(window.confirm(message));
}
