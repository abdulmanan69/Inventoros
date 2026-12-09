// Runs with Node's built-in test runner: `npm run test:js`.
//
// The pure helpers behind the app's own date, month, date-time and time
// fields (resources/js/lib/controls/dateMath.js).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    addDays,
    addMonths,
    clamp,
    inRange,
    monthGrid,
    normalizeValue,
    parseTypedDate,
    parseTypedDateTime,
    parseTypedMonth,
    parseTypedTime,
    patternOrder,
} from '../../resources/js/lib/controls/dateMath.js';

const english = [
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
];
const dmy = { order: ['d', 'm', 'y'], monthNames: english, today: '2026-12-09' };
const mdy = { ...dmy, order: ['m', 'd', 'y'] };

test('a field keeps only values of its own format', () => {
    assert.equal(normalizeValue('date', '2026-08-17'), '2026-08-17');
    assert.equal(normalizeValue('date', '2026-02-30'), '');
    assert.equal(normalizeValue('date', '2026-08-17T00:00:00Z'), '');
    assert.equal(normalizeValue('date', null), '');
    assert.equal(normalizeValue('month', '2026-08'), '2026-08');
    assert.equal(normalizeValue('month', '2026-13'), '');
    assert.equal(normalizeValue('time', '09:05:30'), '09:05');
    assert.equal(normalizeValue('time', '24:00'), '');
    assert.equal(normalizeValue('datetime-local', '2026-08-17T14:30:00'), '2026-08-17T14:30');
    assert.equal(normalizeValue('datetime-local', '2026-08-17 14:30'), '2026-08-17T14:30');
    assert.equal(normalizeValue('datetime-local', '2026-08-17'), '');
});

test('days and months move across month and year ends', () => {
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2024-03-01', -1), '2024-02-29');
    assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
    assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
    assert.equal(addMonths('2024-02-29', 12), '2025-02-28');
});

test('limits', () => {
    assert.equal(clamp('2026-01-01', '2026-02-01', ''), '2026-02-01');
    assert.equal(clamp('2026-05-01', '', '2026-03-01'), '2026-03-01');
    assert.equal(inRange('2026-02-10', '2026-02-01', '2026-02-28'), true);
    assert.equal(inRange('2026-03-01', '2026-02-01', '2026-02-28'), false);
    assert.equal(inRange('2026-03-01', '', ''), true);
});

test('a month view is six weeks from the first day of the week', () => {
    const monday = monthGrid(2026, 12, 1);
    assert.equal(monday.length, 42);
    assert.equal(monday[0].iso, '2026-11-30');
    assert.equal(monday[0].outside, true);
    assert.equal(monday[1].iso, '2026-12-01');
    assert.equal(monday[1].outside, false);

    const sunday = monthGrid(2026, 12, 0);
    assert.equal(sunday[0].iso, '2026-11-29');
    assert.equal(sunday[41].iso, '2027-01-09');
});

test('the order of a date pattern', () => {
    assert.deepEqual(patternOrder('d/m/Y'), ['d', 'm', 'y']);
    assert.deepEqual(patternOrder('m/d/Y'), ['m', 'd', 'y']);
    assert.deepEqual(patternOrder('Y-m-d'), ['y', 'm', 'd']);
    assert.deepEqual(patternOrder('M j, Y'), ['m', 'd', 'y']);
    assert.deepEqual(patternOrder(null), ['d', 'm', 'y']);
});

test('typed dates are read in the organization order', () => {
    assert.equal(parseTypedDate('17/08/2026', dmy), '2026-08-17');
    assert.equal(parseTypedDate('17-8-26', dmy), '2026-08-17');
    assert.equal(parseTypedDate('8/17/2026', mdy), '2026-08-17');
    assert.equal(parseTypedDate('3/4', dmy), '2026-04-03');
    assert.equal(parseTypedDate('3/4', mdy), '2026-03-04');
    assert.equal(parseTypedDate('2026-08-17', mdy), '2026-08-17');
    assert.equal(parseTypedDate('17082026', dmy), '2026-08-17');
    assert.equal(parseTypedDate('3 jan 27', dmy), '2027-01-03');
    assert.equal(parseTypedDate('Aug 17, 2026', dmy), '2026-08-17');
    assert.equal(parseTypedDate('17 August', dmy), '2026-08-17');
    assert.equal(parseTypedDate('31/02/2026', dmy), '');
    assert.equal(parseTypedDate('hello', dmy), '');
    assert.equal(parseTypedDate('', dmy), '');
});

test('typed times, months and date-times', () => {
    assert.equal(parseTypedTime('14:30'), '14:30');
    assert.equal(parseTypedTime('2:30 pm'), '14:30');
    assert.equal(parseTypedTime('12 am'), '00:00');
    assert.equal(parseTypedTime('9'), '09:00');
    assert.equal(parseTypedTime('0915'), '09:15');
    assert.equal(parseTypedTime('25:00'), '');
    assert.equal(parseTypedTime('13 pm'), '');

    assert.equal(parseTypedMonth('08/2026', dmy), '2026-08');
    assert.equal(parseTypedMonth('2026-08', dmy), '2026-08');
    assert.equal(parseTypedMonth('November 2026', dmy), '2026-11');
    assert.equal(parseTypedMonth('aug', dmy), '2026-08');
    assert.equal(parseTypedMonth('2026', dmy), '');

    assert.equal(parseTypedDateTime('17/08/2026 2:30 PM', dmy), '2026-08-17T14:30');
    assert.equal(parseTypedDateTime('17/08/2026', dmy), '2026-08-17T00:00');
    assert.equal(parseTypedDateTime('2026-08-17T09:05', dmy), '2026-08-17T09:05');
    assert.equal(parseTypedDateTime('nonsense', dmy), '');
});
