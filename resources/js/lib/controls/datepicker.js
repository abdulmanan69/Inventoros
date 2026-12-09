// The app's own calendar and clock for date, month, date-time and time
// fields, in place of the browser's pickers.
//
// Each <input type="date|month|datetime-local|time"> becomes a text field
// that shows the day in the organization's date format and opens a calendar
// in the app's look. Pages keep working unchanged: `input.value` still reads
// and writes the same YYYY-MM-DD (or YYYY-MM, YYYY-MM-DDTHH:MM, HH:MM) the
// browser's field used, and a pick fires the usual input and change events,
// so v-model, :value bindings and plain forms see no difference.
//
// A date can also be typed ("17/8/26", "17 Aug", "2026-08-17"); it is read in
// the organization's day-month-year order when the field is left.
// An input marked data-native keeps the browser's picker.

import { displayCalendarDate, formatPhpDate, todayIsoDate } from '../dates.js';
import { orgDateFormat, orgTimeFormat } from '../formatSettings.js';
import * as dm from './dateMath.js';
import { label, locale, todayLabel } from './labels.js';
import { closePanel, el, openPanel, uid } from './panel.js';

const KINDS = new Set(['date', 'month', 'datetime-local', 'time']);
const fields = new WeakMap();
let nativeValue = null;
let open = null;

const pad2 = (n) => String(n).padStart(2, '0');
const hasDate = (kind) => kind === 'date' || kind === 'datetime-local';
const hasTime = (kind) => kind === 'time' || kind === 'datetime-local';

// --- Words and formats ------------------------------------------------------

function monthName(month, width = 'long') {
    return new Date(2001, month - 1, 1).toLocaleDateString(locale(), { month: width });
}

function monthNames() {
    const lists = [];
    for (const language of new Set([locale(), 'en'])) {
        for (const width of ['long', 'short']) {
            lists.push(Array.from({ length: 12 }, (_, i) => new Date(2001, i, 1).toLocaleDateString(language, { month: width })));
        }
    }

    return lists;
}

function dayOrder() {
    if (orgDateFormat()) return dm.patternOrder(orgDateFormat());
    try {
        const kinds = { day: 'd', month: 'm', year: 'y' };
        const order = new Intl.DateTimeFormat(locale()).formatToParts(new Date(2001, 1, 3))
            .map((part) => kinds[part.type]).filter(Boolean);
        return order.length === 3 ? order : ['d', 'm', 'y'];
    } catch {
        return ['d', 'm', 'y'];
    }
}

// The first day of the week: the viewer's region when the browser speaks the
// app's language, else the language's own, else Monday.
function weekStart() {
    try {
        const browser = new Intl.Locale(navigator.language);
        const app = new Intl.Locale(locale());
        const source = browser.language === app.language && browser.region ? browser : app.region ? app : null;
        const info = source && (typeof source.getWeekInfo === 'function' ? source.getWeekInfo() : source.weekInfo);
        if (info?.firstDay) return info.firstDay % 7;
    } catch {
        // Older browsers: Monday.
    }

    return 1;
}

function twelveHour() {
    if (orgTimeFormat()) return /[gh]/.test(orgTimeFormat());
    try {
        return new Intl.DateTimeFormat(locale(), { hour: 'numeric' }).resolvedOptions().hour12 === true;
    } catch {
        return false;
    }
}

function showTime(value) {
    const [hour, minute] = value.split(':').map(Number);
    const date = new Date(2001, 0, 1, hour, minute);

    return orgTimeFormat()
        ? formatPhpDate(date, orgTimeFormat())
        : date.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
}

function show(kind, value) {
    if (!value) return '';
    if (kind === 'date') return displayCalendarDate(value);
    if (kind === 'time') return showTime(value);
    if (kind === 'month') {
        const [year, month] = value.split('-').map(Number);
        return new Date(year, month - 1, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
    }

    return `${displayCalendarDate(value.slice(0, 10))} ${showTime(value.slice(11))}`;
}

function parse(kind, text) {
    const options = { order: dayOrder(), monthNames: monthNames(), today: todayIsoDate() };
    if (kind === 'date') return dm.parseTypedDate(text, options);
    if (kind === 'time') return dm.parseTypedTime(text);
    if (kind === 'month') return dm.parseTypedMonth(text, options);

    return dm.parseTypedDateTime(text, options);
}

function hint(kind) {
    if (kind === 'month') return '';
    const time = twelveHour() ? 'hh:mm am' : 'hh:mm';
    if (kind === 'time') return time;
    const words = { d: 'dd', m: 'mm', y: 'yyyy' };
    const separator = /[^A-Za-z\\]/.exec(orgDateFormat() || '')?.[0] || '/';
    const day = dayOrder().map((part) => words[part]).join(separator);

    return kind === 'date' ? day : `${day} ${time}`;
}

// --- The field --------------------------------------------------------------

function render(input) {
    const state = fields.get(input);
    nativeValue.set.call(input, show(state.kind, state.value));
}

function bounds(input, kind) {
    const min = dm.normalizeValue(kind, input.getAttribute('min'));
    const max = dm.normalizeValue(kind, input.getAttribute('max'));

    return { min, max };
}

function emit(input) {
    const state = fields.get(input);
    state.emitting = true;
    try {
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    } finally {
        state.emitting = false;
    }
}

function setValue(input, value) {
    const state = fields.get(input);
    state.dirty = false;
    if (value === state.value) {
        render(input);
        return;
    }
    state.value = value;
    render(input);
    emit(input);
}

// Read what was typed; an unreadable or out-of-range entry puts the last
// good value back.
function commitTyped(input) {
    const state = fields.get(input);
    if (!state?.dirty) return;
    const text = nativeValue.get.call(input).trim();
    if (text === '') {
        setValue(input, '');
        return;
    }
    const value = parse(state.kind, text);
    const { min, max } = bounds(input, state.kind);
    if (value && dm.inRange(value, min, max)) setValue(input, value);
    else {
        state.dirty = false;
        render(input);
    }
}

function enhance(input) {
    const kind = input.getAttribute('type');
    if (fields.has(input)) {
        // A re-render put the original type back: stay a text field.
        if (KINDS.has(kind)) input.type = 'text';
        return;
    }
    if (!KINDS.has(kind) || input.hasAttribute('data-native')) return;

    const state = { kind, value: dm.normalizeValue(kind, nativeValue.get.call(input)), dirty: false, emitting: false };
    fields.set(input, state);

    input.dataset.ctl = kind;
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-haspopup', 'dialog');
    input.setAttribute('aria-expanded', 'false');
    // On a phone the calendar is the keyboard.
    if (window.matchMedia?.('(pointer: coarse)').matches) input.setAttribute('inputmode', 'none');
    if (!input.getAttribute('placeholder')) {
        const text = hint(kind);
        if (text) input.setAttribute('placeholder', text);
    }

    Object.defineProperty(input, 'value', {
        configurable: true,
        enumerable: true,
        get: () => state.value,
        set: (next) => {
            state.value = dm.normalizeValue(kind, next);
            state.dirty = false;
            render(input);
            if (open?.input === input) syncPicker();
        },
    });

    render(input);
}

function enhanceWithin(root) {
    if (!(root instanceof Element)) return;
    if (root instanceof HTMLInputElement) enhance(root);
    for (const input of root.querySelectorAll('input[type="date"],input[type="month"],input[type="datetime-local"],input[type="time"]')) {
        enhance(input);
    }
}

// --- The picker -------------------------------------------------------------

const today = () => todayIsoDate();

function datePart(state) {
    if (state.kind === 'date') return state.value;
    if (state.kind === 'datetime-local') return state.value.slice(0, 10);
    if (state.kind === 'month' && state.value) return `${state.value}-01`;

    return '';
}

const timePart = (state) => (state.kind === 'time' ? state.value : state.kind === 'datetime-local' ? state.value.slice(11) : '');

function dayBounds(input, kind) {
    const { min, max } = bounds(input, kind);
    if (kind === 'datetime-local') return { min: min.slice(0, 10), max: max.slice(0, 10) };

    return { min, max };
}

function iconButton(act, name, text) {
    return el('button', { type: 'button', class: `ctl-nav ctl-nav-${name}`, 'data-act': act, 'aria-label': text, title: text, tabindex: '-1' });
}

function header(title, titleAct) {
    return el('div', { class: 'ctl-cal-head' }, [
        iconButton('prev', 'prev', label('previous')),
        el('button', { type: 'button', class: 'ctl-cal-title', 'data-act': titleAct, text: title, tabindex: '-1', disabled: titleAct ? null : true }),
        iconButton('next', 'next', label('next')),
    ]);
}

function daysView() {
    const { input, state, cursor } = open;
    const { year, month } = dm.splitDay(cursor);
    const start = weekStart();
    const { min, max } = dayBounds(input, state.kind);
    const picked = datePart(state);
    const now = today();
    const title = new Date(year, month - 1, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' });

    const weekdays = el('div', { class: 'ctl-weekdays', 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, i) => {
        // 2001-01-07 was a Sunday.
        const date = new Date(2001, 0, 7 + ((start + i) % 7));
        return el('span', { text: date.toLocaleDateString(locale(), { weekday: 'short' }).slice(0, 2) });
    }));

    const grid = el('div', { class: 'ctl-days', role: 'grid', 'aria-label': title }, dm.monthGrid(year, month, start).map((cell) => {
        const parts = dm.splitDay(cell.iso);
        const full = new Date(parts.year, parts.month - 1, parts.day).toLocaleDateString(locale(), { dateStyle: 'full' });
        const node = el('button', {
            type: 'button',
            class: 'ctl-day',
            tabindex: '-1',
            'data-act': 'day',
            'data-value': cell.iso,
            'aria-label': full,
            'aria-selected': cell.iso === picked ? 'true' : 'false',
            'aria-current': cell.iso === now ? 'date' : null,
            disabled: !dm.inRange(cell.iso, min, max),
            text: String(cell.day),
        });
        if (cell.outside) node.classList.add('is-outside');
        if (cell.iso === cursor) {
            node.classList.add('is-cursor');
            node.id = open.cursorId;
        }
        return node;
    }));

    return [header(title, 'months'), weekdays, grid];
}

function monthsView() {
    const { input, state, cursor } = open;
    const { year, month } = dm.splitDay(cursor);
    const { min, max } = state.kind === 'month' ? bounds(input, 'month') : { min: '', max: '' };
    const picked = state.kind === 'month' ? state.value : datePart(state).slice(0, 7);
    const thisMonth = today().slice(0, 7);

    const grid = el('div', { class: 'ctl-tiles', role: 'grid' }, Array.from({ length: 12 }, (_, i) => {
        const value = `${String(year).padStart(4, '0')}-${pad2(i + 1)}`;
        const node = el('button', {
            type: 'button',
            class: 'ctl-tile',
            tabindex: '-1',
            'data-act': 'month',
            'data-value': value,
            'aria-label': `${monthName(i + 1)} ${year}`,
            'aria-selected': value === picked ? 'true' : 'false',
            'aria-current': value === thisMonth ? 'date' : null,
            disabled: !dm.inRange(value, min, max),
            text: monthName(i + 1, 'short'),
        });
        if (i + 1 === month) {
            node.classList.add('is-cursor');
            node.id = open.cursorId;
        }
        return node;
    }));

    return [header(String(year), 'years'), grid];
}

function yearsView() {
    const { cursor, state } = open;
    const { year } = dm.splitDay(cursor);
    const first = year - (((year % 12) + 12) % 12);
    const picked = Number(datePart(state).slice(0, 4)) || null;
    const thisYear = Number(today().slice(0, 4));

    const grid = el('div', { class: 'ctl-tiles', role: 'grid' }, Array.from({ length: 12 }, (_, i) => {
        const value = first + i;
        const node = el('button', {
            type: 'button',
            class: 'ctl-tile',
            tabindex: '-1',
            'data-act': 'year',
            'data-value': String(value),
            'aria-selected': value === picked ? 'true' : 'false',
            'aria-current': value === thisYear ? 'date' : null,
            text: String(value),
        });
        if (value === year) {
            node.classList.add('is-cursor');
            node.id = open.cursorId;
        }
        return node;
    }));

    return [header(`${first} \u2013 ${first + 11}`, null), grid];
}

function timeView() {
    const { state } = open;
    const value = timePart(state);
    const [hour, minute] = value ? value.split(':').map(Number) : [null, null];
    const half = twelveHour();

    const column = (name, entries) => el('div', { class: 'ctl-time-col', 'data-col': name }, entries.map((entry) => el('button', {
        type: 'button',
        class: 'ctl-time-item',
        tabindex: '-1',
        'data-act': name,
        'data-value': String(entry.value),
        'aria-pressed': entry.on ? 'true' : 'false',
        text: entry.text,
    })));

    const hours = half
        ? Array.from({ length: 12 }, (_, i) => ({ value: i + 1, text: pad2(i + 1), on: hour !== null && (hour % 12 || 12) === i + 1 }))
        : Array.from({ length: 24 }, (_, i) => ({ value: i, text: pad2(i), on: hour === i }));

    const steps = new Set(Array.from({ length: 12 }, (_, i) => i * 5));
    if (minute !== null) steps.add(minute);
    const minutes = [...steps].sort((a, b) => a - b).map((value) => ({ value, text: pad2(value), on: minute === value }));

    const columns = [column('hour', hours), column('minute', minutes)];
    if (half) {
        const names = [0, 12].map((h) => new Intl.DateTimeFormat(locale(), { hour: 'numeric', hour12: true })
            .formatToParts(new Date(2001, 0, 1, h)).find((part) => part.type === 'dayPeriod')?.value || (h ? 'PM' : 'AM'));
        columns.push(column('half', [
            { value: 0, text: names[0], on: hour !== null && hour < 12 },
            { value: 12, text: names[1], on: hour !== null && hour >= 12 },
        ]));
    }

    return el('div', { class: 'ctl-time' }, columns);
}

function footer() {
    const { input, state } = open;
    const buttons = [];
    if (!input.required) {
        buttons.push(el('button', { type: 'button', class: 'ctl-link', 'data-act': 'clear', text: label('clear'), tabindex: '-1' }));
    }
    buttons.push(el('span', { class: 'ctl-spacer' }));
    if (state.kind !== 'time') {
        buttons.push(el('button', { type: 'button', class: 'ctl-link', 'data-act': 'today', text: todayLabel(), tabindex: '-1' }));
    }
    if (hasTime(state.kind)) {
        buttons.push(el('button', { type: 'button', class: 'ctl-link is-strong', 'data-act': 'close', text: label('close'), tabindex: '-1' }));
    }

    return el('div', { class: 'ctl-cal-foot' }, buttons);
}

function draw({ keepScroll = false } = {}) {
    const { panel, state, view } = open;
    const scroll = keepScroll
        ? [...panel.querySelectorAll('.ctl-time-col')].map((col) => col.scrollTop)
        : null;

    const parts = [];
    if (state.kind !== 'time') {
        const body = view === 'years' ? yearsView() : view === 'months' ? monthsView() : daysView();
        parts.push(el('div', { class: 'ctl-cal-body' }, body));
    }
    if (hasTime(state.kind) && view === 'days') parts.push(timeView());

    panel.replaceChildren(el('div', { class: 'ctl-cal-main' }, parts), footer());
    panel.dataset.kind = state.kind;

    const columns = [...panel.querySelectorAll('.ctl-time-col')];
    columns.forEach((col, i) => {
        if (scroll && scroll[i] != null) {
            col.scrollTop = scroll[i];
            return;
        }
        const on = col.querySelector('[aria-pressed="true"]');
        if (on) col.scrollTop = on.offsetTop - col.clientHeight / 2 + on.offsetHeight / 2;
    });

    if (panel.querySelector(`#${open.cursorId}`)) open.input.setAttribute('aria-activedescendant', open.cursorId);
    else open.input.removeAttribute('aria-activedescendant');
    open.handle?.reposition();
}

// The field's value changed from outside while the picker is open.
function syncPicker() {
    const day = datePart(open.state);
    if (day) open.cursor = day;
    draw({ keepScroll: true });
}

function moveCursor(next) {
    const { input, state } = open;
    const { min, max } = state.kind === 'month' ? { min: '', max: '' } : dayBounds(input, state.kind);
    open.cursor = dm.clamp(next, min, max);
    draw({ keepScroll: true });
}

function closePicker() {
    if (!open) return;
    const { input, handle } = open;
    open = null;
    handle.close();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
}

function pickDay(value) {
    const { input, state } = open;
    if (state.kind === 'date') {
        closePicker();
        setValue(input, value);
        return;
    }
    open.cursor = value;
    setValue(input, `${value}T${timePart(state) || '00:00'}`);
    draw({ keepScroll: true });
}

function pickTime(act, raw) {
    const { input, state } = open;
    const current = timePart(state);
    let [hour, minute] = current ? current.split(':').map(Number) : [twelveHour() ? 12 : 0, 0];
    const number = Number(raw);

    if (act === 'minute') minute = number;
    else if (act === 'half') hour = (hour % 12) + number;
    else if (twelveHour()) hour = (number % 12) + (hour >= 12 ? 12 : 0);
    else hour = number;

    const time = `${pad2(hour)}:${pad2(minute)}`;
    setValue(input, state.kind === 'time' ? time : `${datePart(state) || open.cursor}T${time}`);
    draw({ keepScroll: true });
}

function onPanelClick(event) {
    const button = event.target.closest('button[data-act]');
    if (!button || !open || button.disabled) return;
    const { act, value } = button.dataset;
    const { input, state, view, cursor } = open;

    if (act === 'prev' || act === 'next') {
        const step = act === 'prev' ? -1 : 1;
        const months = view === 'days' ? 1 : view === 'months' ? 12 : 144;
        open.cursor = dm.addMonths(cursor, step * months);
        draw({ keepScroll: true });
    } else if (act === 'months' || act === 'years') {
        open.view = act;
        draw();
    } else if (act === 'day') {
        pickDay(value);
    } else if (act === 'month') {
        if (state.kind === 'month') {
            closePicker();
            setValue(input, value);
        } else {
            const day = dm.splitDay(cursor).day;
            const [year, month] = value.split('-').map(Number);
            open.cursor = dm.isoDay(year, month, Math.min(day, dm.daysInMonth(year, month)));
            open.view = 'days';
            draw();
        }
    } else if (act === 'year') {
        const { month, day } = dm.splitDay(cursor);
        const year = Number(value);
        open.cursor = dm.isoDay(year, month, Math.min(day, dm.daysInMonth(year, month)));
        open.view = 'months';
        draw();
    } else if (act === 'hour' || act === 'minute' || act === 'half') {
        pickTime(act, value);
    } else if (act === 'clear') {
        closePicker();
        setValue(input, '');
    } else if (act === 'today') {
        const now = today();
        if (state.kind === 'month') {
            closePicker();
            setValue(input, now.slice(0, 7));
        } else if (dm.inRange(now, dayBounds(input, state.kind).min, dayBounds(input, state.kind).max)) {
            pickDay(now);
        }
    } else if (act === 'close') {
        closePicker();
    }
}

function openPicker(input) {
    const state = fields.get(input);
    if (!state || input.disabled || input.readOnly) return;
    if (open?.input === input) return;
    closePanel();

    const { min, max } = state.kind === 'month' ? { min: '', max: '' } : dayBounds(input, state.kind);
    const panel = el('div', { class: 'ctl-calendar', role: 'dialog', 'aria-label': input.getAttribute('aria-label') || '' });
    panel.addEventListener('mousedown', (event) => event.preventDefault());
    panel.addEventListener('click', onPanelClick);

    const picker = {
        input,
        state,
        panel,
        view: state.kind === 'month' ? 'months' : 'days',
        cursor: dm.clamp(datePart(state) || today(), min, max),
        cursorId: uid('ctl-cursor'),
        handle: null,
    };
    open = picker;
    picker.handle = openPanel(input, panel, {
        onClose: () => {
            if (open === picker) closePicker();
        },
    });
    input.setAttribute('aria-expanded', 'true');
    draw();
}

function onOpenKey(event) {
    const { state, view, cursor, input } = open;
    const { key } = event;
    let handled = true;

    if (key === 'Escape') closePicker();
    else if (key === 'Tab') {
        commitTyped(input);
        closePicker();
        handled = false;
    } else if (key === 'Enter') {
        if (state.dirty) {
            commitTyped(input);
            closePicker();
        } else if (state.kind === 'time') closePicker();
        else open.panel.querySelector(`#${open.cursorId}`)?.click();
    } else if (state.kind === 'time' || state.dirty) {
        handled = false;
    } else if (view === 'days') {
        if (key === 'ArrowLeft') moveCursor(dm.addDays(cursor, -1));
        else if (key === 'ArrowRight') moveCursor(dm.addDays(cursor, 1));
        else if (key === 'ArrowUp') moveCursor(dm.addDays(cursor, -7));
        else if (key === 'ArrowDown') moveCursor(dm.addDays(cursor, 7));
        else if (key === 'PageUp') moveCursor(dm.addMonths(cursor, event.shiftKey ? -12 : -1));
        else if (key === 'PageDown') moveCursor(dm.addMonths(cursor, event.shiftKey ? 12 : 1));
        else handled = false;
    } else {
        const unit = view === 'months' ? 1 : 12;
        if (key === 'ArrowLeft') moveCursor(dm.addMonths(cursor, -unit));
        else if (key === 'ArrowRight') moveCursor(dm.addMonths(cursor, unit));
        else if (key === 'ArrowUp') moveCursor(dm.addMonths(cursor, -3 * unit));
        else if (key === 'ArrowDown') moveCursor(dm.addMonths(cursor, 3 * unit));
        else if (key === 'PageUp') moveCursor(dm.addMonths(cursor, -12 * unit));
        else if (key === 'PageDown') moveCursor(dm.addMonths(cursor, 12 * unit));
        else handled = false;
    }

    if (handled) {
        event.preventDefault();
        event.stopPropagation();
    }
}

// --- Wiring -----------------------------------------------------------------

export function installDatePickers() {
    nativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    enhanceWithin(document.documentElement);
    new MutationObserver((records) => {
        for (const record of records) {
            if (record.type === 'attributes') {
                // A page switched a field's type (to a date field).
                if (record.target instanceof HTMLInputElement) enhance(record.target);
                continue;
            }
            for (const node of record.addedNodes) enhanceWithin(node);
        }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['type'] });

    document.addEventListener('click', (event) => {
        if (fields.has(event.target)) openPicker(event.target);
    });

    document.addEventListener('keydown', (event) => {
        const input = event.target;
        const state = fields.get(input);
        if (!state) return;
        if (open?.input === input) {
            onOpenKey(event);
            return;
        }
        if (event.key === 'ArrowDown' || event.key === 'F4') {
            event.preventDefault();
            openPicker(input);
        } else if (event.key === 'Enter') {
            // Before the form reads the field.
            commitTyped(input);
        }
    }, true);

    // What is typed is not a value yet: pages only hear about a whole date.
    document.addEventListener('input', (event) => {
        const state = fields.get(event.target);
        if (!state || state.emitting) return;
        event.stopImmediatePropagation();
        state.dirty = true;
        if (open?.input !== event.target || state.kind === 'time') return;
        const value = parse(state.kind, nativeValue.get.call(event.target));
        const day = state.kind === 'month' && value ? `${value}-01` : value.slice(0, 10);
        if (day) {
            open.cursor = day;
            open.view = state.kind === 'month' ? 'months' : 'days';
            draw({ keepScroll: true });
        }
    }, true);

    document.addEventListener('change', (event) => {
        const state = fields.get(event.target);
        if (!state || state.emitting) return;
        event.stopImmediatePropagation();
        commitTyped(event.target);
    }, true);

    document.addEventListener('focusout', (event) => {
        if (!fields.has(event.target)) return;
        commitTyped(event.target);
        if (open?.input === event.target && !(event.relatedTarget instanceof Node && open.panel.contains(event.relatedTarget))) {
            closePicker();
        }
    });

    // A plain (non-Inertia) form sends the value, not the text on screen.
    document.addEventListener('formdata', (event) => {
        for (const input of event.target.querySelectorAll('input[data-ctl][name]')) {
            const state = fields.get(input);
            if (state && !input.disabled) event.formData.set(input.name, state.value);
        }
    });
}

/** Show every date field again after the language or date format changed. */
export function refreshDateFields() {
    for (const input of document.querySelectorAll('input[data-ctl]')) {
        const state = fields.get(input);
        if (state && !state.dirty) render(input);
    }
}
