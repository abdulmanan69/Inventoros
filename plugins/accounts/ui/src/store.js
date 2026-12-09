// Shared state and helpers for every Accounts screen.
import { reactive } from 'vue';

export const store = reactive({
    dataUrl: '',
    actionUrl: '',
    currency: 'USD',
    organization: '',
    accounts: [],
    settings: {},
    costCentres: [],
    can: { post: false, manage: false, stock: false },
    today: new Date().toISOString().slice(0, 10),
    ready: false,
    // A voucher id to show in the detail dialog, from any screen.
    openVoucher: null,
    // { name, params } set by a screen that wants a report opened.
    openReport: null,
    // Bumped when a voucher is voided, so open lists reload.
    voucherChanged: 0,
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
        store.accounts = result.data.accounts;
        store.settings = result.data.settings;
        store.costCentres = result.data.cost_centres || [];
        store.can = result.data.can;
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

/** Plain figure with two decimals, for dense tables. */
export function figure(value) {
    const number = Number(value || 0);
    if (Math.abs(number) < 0.005) {
        return '';
    }
    return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number);
}

export function accountLabel(account) {
    return account ? `${account.code} ${account.name}` : '';
}

export function accountsOf(filter) {
    return store.accounts.filter((account) => account.is_active && filter(account));
}

export const TYPE_LABELS = {
    journal: 'Journal voucher', cash_payment: 'Cash payment', cash_receipt: 'Cash received',
    bank_payment: 'Bank payment', bank_receipt: 'Bank received', expense: 'Expense',
    sales: 'Sale', receipt: 'Customer payment', refund: 'Customer refund', purchase: 'Purchase',
    sales_return: 'Sales return', purchase_return: 'Purchase return', stock: 'Stock adjustment',
    opening: 'Opening balance', depreciation: 'Depreciation', asset: 'Asset purchase',
    disposal: 'Asset disposal', salary: 'Salary', cheque: 'Cheque',
};

export const typeLabel = (type) => TYPE_LABELS[type] || type;

export function monthStart(day) {
    return `${(day || store.today).slice(0, 7)}-01`;
}

/** Download the rows of an HTML table as a CSV file. */
export function downloadTable(table, name) {
    if (!table) {
        return;
    }
    const lines = [];
    table.querySelectorAll('tr').forEach((row) => {
        const cells = [];
        row.querySelectorAll('th,td').forEach((cell) => {
            const text = (cell.innerText || '').replace(/\s+/g, ' ').trim();
            cells.push(`"${text.replace(/"/g, '""')}"`);
        });
        lines.push(cells.join(','));
    });
    const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${name}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
}

// The app's own confirm and prompt boxes (a promise each). An older app
// without them falls back to the browser's.
export function confirmBox(message, options = { danger: true }) {
    const dialogs = window.Inventoros?.dialogs;

    return dialogs ? dialogs.confirm(message, options) : Promise.resolve(window.confirm(message));
}

export function promptBox(message, value = '') {
    const dialogs = window.Inventoros?.dialogs;

    return dialogs ? dialogs.prompt(message, { value, type: 'number' }) : Promise.resolve(window.prompt(message, value));
}

