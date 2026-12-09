// Pure date helpers for the custom date, month, date-time and time fields.
// No DOM here, so Node tests cover them (tests/js/controlsDateMath.test.js).
//
// Field values keep the formats the browser's own inputs use, because pages
// and the server already read and write them:
//   date            YYYY-MM-DD
//   month           YYYY-MM
//   datetime-local  YYYY-MM-DDTHH:MM
//   time            HH:MM

const pad2 = (n) => String(n).padStart(2, '0');

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH = /^(\d{4})-(\d{2})$/;
const TIME = /^(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/;
const DATETIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/** Whether year, month (1-12) and day name a real calendar day. */
export function isRealDay(year, month, day) {
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
    if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return false;

    return day <= daysInMonth(year, month);
}

/** Days in a month (month is 1-12). */
export function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
}

export const isoDay = (year, month, day) => `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;

/** { year, month, day } of a YYYY-MM-DD string, or null. */
export function splitDay(iso) {
    const match = DATE.exec(iso || '');
    if (!match) return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];

    return isRealDay(year, month, day) ? { year, month, day } : null;
}

/**
 * The value a field of this kind holds for `raw`, or '' when `raw` is not a
 * valid value (what the browser's own input does with a bad value).
 *
 * @param {'date'|'month'|'datetime-local'|'time'} kind
 * @param {unknown} raw
 */
export function normalizeValue(kind, raw) {
    const text = raw == null ? '' : String(raw).trim();
    if (text === '') return '';

    if (kind === 'date') return splitDay(text) ? text : '';

    if (kind === 'month') {
        const match = MONTH.exec(text);
        return match && Number(match[2]) >= 1 && Number(match[2]) <= 12 ? text : '';
    }

    if (kind === 'time') {
        const match = TIME.exec(text);
        return match && Number(match[1]) < 24 && Number(match[2]) < 60 ? `${match[1]}:${match[2]}` : '';
    }

    const match = DATETIME.exec(text);
    if (!match || !splitDay(match[1]) || normalizeValue('time', match[2]) === '') return '';

    return `${match[1]}T${match[2]}`;
}

/** Move a day by a number of days. */
export function addDays(iso, count) {
    const day = splitDay(iso);
    if (!day) return iso;
    const date = new Date(day.year, day.month - 1, day.day + count);

    return isoDay(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** Move a day by a number of months, keeping the day when the month has it. */
export function addMonths(iso, count) {
    const day = splitDay(iso);
    if (!day) return iso;
    const first = new Date(day.year, day.month - 1 + count, 1);
    const year = first.getFullYear();
    const month = first.getMonth() + 1;

    return isoDay(year, month, Math.min(day.day, daysInMonth(year, month)));
}

/** Keep a value inside [min, max]; either bound may be empty. */
export function clamp(value, min, max) {
    if (min && value < min) return min;
    if (max && value > max) return max;

    return value;
}

export const inRange = (value, min, max) => !(min && value < min) && !(max && value > max);

/**
 * The six weeks a month view shows: 42 days starting on `weekStart`
 * (0 = Sunday ... 6 = Saturday).
 *
 * @returns {{ iso: string, day: number, outside: boolean }[]}
 */
export function monthGrid(year, month, weekStart = 1) {
    const first = new Date(year, month - 1, 1);
    const lead = (first.getDay() - weekStart + 7) % 7;
    const cells = [];

    for (let i = 0; i < 42; i++) {
        const date = new Date(year, month - 1, 1 - lead + i);
        cells.push({
            iso: isoDay(date.getFullYear(), date.getMonth() + 1, date.getDate()),
            day: date.getDate(),
            outside: date.getMonth() !== month - 1,
        });
    }

    return cells;
}

/**
 * The order of day, month and year in a PHP-style date pattern ("d/m/Y" is
 * ['d', 'm', 'y']). Falls back to day, month, year.
 */
export function patternOrder(pattern) {
    const order = [];
    const kinds = { d: 'd', j: 'd', m: 'm', n: 'm', M: 'm', F: 'm', Y: 'y', y: 'y' };
    const text = String(pattern || '');

    for (let i = 0; i < text.length; i++) {
        if (text[i] === '\\') {
            i++;
            continue;
        }
        const kind = kinds[text[i]];
        if (kind && !order.includes(kind)) order.push(kind);
    }
    for (const kind of ['d', 'm', 'y']) {
        if (!order.includes(kind)) order.push(kind);
    }

    return order;
}

const fullYear = (value, digits) => (digits <= 2 ? 2000 + value : value);

/**
 * Read a typed date. Accepts YYYY-MM-DD, numbers in the given order
 * ("17/08/2026", "17-8-26", "17 8"), and a month name ("17 Aug 2026").
 *
 * @param {string} text
 * @param {{ order?: string[], monthNames?: string[][], today?: string }} [options]
 *        monthNames: lists of twelve names (any language); today: YYYY-MM-DD,
 *        the year used when none is typed.
 * @returns {string} YYYY-MM-DD, or '' when the text is not a date
 */
export function parseTypedDate(text, options = {}) {
    const order = options.order || ['d', 'm', 'y'];
    const tokens = String(text || '').toLocaleLowerCase().match(/\d+|\p{L}+/gu) || [];
    if (tokens.length === 0) return '';

    const thisYear = Number((options.today || '').slice(0, 4)) || new Date().getFullYear();
    let month = null;
    const numbers = [];

    for (const token of tokens) {
        if (/^\d+$/.test(token)) {
            numbers.push({ value: Number(token), digits: token.length });
            continue;
        }
        if (month !== null) continue;
        for (const names of options.monthNames || []) {
            const index = names.findIndex((name) => {
                const clean = String(name).toLocaleLowerCase().replace(/\.$/, '');
                return clean !== '' && (clean === token || (token.length >= 3 && clean.startsWith(token)));
            });
            if (index !== -1) {
                month = index + 1;
                break;
            }
        }
    }

    let year;
    let day;

    if (month !== null) {
        // A month name: the other numbers are the day and maybe the year.
        if (numbers.length === 0 || numbers.length > 2) return '';
        if (numbers.length === 1) {
            [day, year] = [numbers[0].value, thisYear];
        } else {
            const yearFirst = numbers[0].digits > 2 || numbers[0].value > 31
                || (order.indexOf('y') < order.indexOf('d') && numbers[1].digits <= 2 && numbers[1].value <= 31 && numbers[0].digits > 2);
            const [a, b] = yearFirst ? [numbers[1], numbers[0]] : numbers;
            [day, year] = [a.value, fullYear(b.value, b.digits)];
        }
    } else if (numbers.length === 3 && numbers[0].digits === 4) {
        // Year first is always year, month, day.
        [year, month, day] = numbers.map((n) => n.value);
    } else if (numbers.length === 3) {
        const parts = {};
        order.forEach((kind, i) => { parts[kind] = numbers[i]; });
        [day, month, year] = [parts.d.value, parts.m.value, fullYear(parts.y.value, parts.y.digits)];
    } else if (numbers.length === 2) {
        const short = order.filter((kind) => kind !== 'y');
        const parts = {};
        short.forEach((kind, i) => { parts[kind] = numbers[i]; });
        [day, month, year] = [parts.d.value, parts.m.value, thisYear];
    } else if (numbers.length === 1 && /^\d{8}$/.test(tokens[0]) && tokens.length === 1) {
        // 17082026 or 20260817, by the order.
        const digits = tokens[0];
        if (order[0] === 'y') {
            [year, month, day] = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)].map(Number);
        } else {
            const first = Number(digits.slice(0, 2));
            const second = Number(digits.slice(2, 4));
            year = Number(digits.slice(4));
            [day, month] = order.indexOf('d') < order.indexOf('m') ? [first, second] : [second, first];
        }
    } else {
        return '';
    }

    return isRealDay(year, month, day) ? isoDay(year, month, day) : '';
}

/**
 * Read a typed time: "14:30", "1430", "2:30 pm", "9" (09:00), "9pm".
 *
 * @returns {string} HH:MM, or ''
 */
export function parseTypedTime(text) {
    const match = /^\s*(\d{1,2})(?:\s*[:.]?\s*(\d{2}))?\s*(a|p)?\.?\s*m?\.?\s*$/i.exec(String(text || ''));
    if (!match) return '';

    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);
    const half = match[3]?.toLowerCase();

    if (half) {
        if (hour < 1 || hour > 12) return '';
        hour = (hour % 12) + (half === 'p' ? 12 : 0);
    }

    return hour < 24 && minute < 60 ? `${pad2(hour)}:${pad2(minute)}` : '';
}

/**
 * Read a typed month: "08/2026", "2026-08", "Aug 2026", "August" (this year).
 *
 * @returns {string} YYYY-MM, or ''
 */
export function parseTypedMonth(text, options = {}) {
    const tokens = String(text || '').toLocaleLowerCase().match(/\d+|\p{L}+/gu) || [];
    const thisYear = Number((options.today || '').slice(0, 4)) || new Date().getFullYear();
    let month = null;
    let year = null;

    for (const token of tokens) {
        if (/^\d+$/.test(token)) {
            const value = Number(token);
            if (token.length === 4) year = value;
            else if (month === null && value >= 1 && value <= 12) month = value;
            else if (year === null && token.length === 2) year = 2000 + value;
            else return '';
            continue;
        }
        if (month !== null) continue;
        for (const names of options.monthNames || []) {
            const index = names.findIndex((name) => {
                const clean = String(name).toLocaleLowerCase().replace(/\.$/, '');
                return clean !== '' && (clean === token || (token.length >= 3 && clean.startsWith(token)));
            });
            if (index !== -1) {
                month = index + 1;
                break;
            }
        }
    }

    if (month === null) return '';

    return `${String(year ?? thisYear).padStart(4, '0')}-${pad2(month)}`;
}

/**
 * Read a typed date and time: a date, then an optional time ("17/08/2026
 * 2:30 pm"). Without a time it is midnight.
 *
 * @returns {string} YYYY-MM-DDTHH:MM, or ''
 */
export function parseTypedDateTime(text, options = {}) {
    const value = String(text || '').trim();
    const match = /^(.*?\d)[\s,T]+(\d{1,2}[:.]\d{2}\s*(?:[ap]\.?\s*m\.?)?)$/i.exec(value);
    const day = parseTypedDate(match ? match[1] : value, options);
    if (!day) return '';
    const time = match ? parseTypedTime(match[2]) : '00:00';

    return time ? `${day}T${time}` : '';
}
