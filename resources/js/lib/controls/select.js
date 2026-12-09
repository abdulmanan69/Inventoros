// The app's own dropdown list for every <select>.
//
// The closed field stays a real <select> (so forms, v-model, labels and
// validation are untouched); only the list the browser would draw is
// replaced: a styled, searchable, keyboard-driven list in the app's look.
// Works through event delegation, so it also covers plugin screens and
// selects added later. A <select multiple> gets a closed field of its own
// (./fields.js) that opens the same list with a tick box per entry. A list
// box (size > 1) and anything marked data-native keep the browser's behaviour.

import { label, locale } from './labels.js';
import { closePanel, el, openPanel, uid } from './panel.js';

// A list this long gets a search box.
const SEARCH_FROM = 10;
const PAGE = 8;

let open = null;

const eligible = (node) => node instanceof HTMLSelectElement
    && !node.multiple
    && node.size <= 1
    && !node.disabled
    && !node.hasAttribute('data-native');

const optionText = (option) => (option.label || option.textContent || '').trim();

function buildItems(select, list) {
    const items = [];

    const addOption = (option, groupDisabled, group) => {
        if (option.hidden) return;
        const text = optionText(option);
        const node = el('div', {
            class: 'ctl-option',
            role: 'option',
            id: uid('ctl-option'),
            'aria-selected': (select.multiple ? option.selected : option.index === select.selectedIndex) ? 'true' : 'false',
            'aria-disabled': option.disabled || groupDisabled ? 'true' : null,
        }, [el('span', { class: 'ctl-option-label', text: text || '\u00a0' })]);
        if (option.value === '') node.classList.add('is-placeholder');
        (group || list).appendChild(node);
        items.push({
            node,
            index: option.index,
            text: text.toLocaleLowerCase(locale()),
            disabled: option.disabled || groupDisabled,
            hidden: false,
        });
    };

    for (const child of select.children) {
        if (child instanceof HTMLOptGroupElement) {
            if (child.hidden) continue;
            const group = el('div', { class: 'ctl-group', role: 'group', 'aria-label': child.label }, [
                el('div', { class: 'ctl-group-label', text: child.label, 'aria-hidden': 'true' }),
            ]);
            list.appendChild(group);
            for (const option of child.children) {
                if (option instanceof HTMLOptionElement) addOption(option, child.disabled, group);
            }
        } else if (child instanceof HTMLOptionElement) {
            addOption(child, false, null);
        }
    }

    return items;
}

function setActive(item, { scroll = true } = {}) {
    if (!open) return;
    open.active?.node.classList.remove('is-active');
    open.active = item || null;
    const owner = open.search || open.anchor;
    if (item) {
        item.node.classList.add('is-active');
        owner.setAttribute('aria-activedescendant', item.node.id);
        if (scroll) item.node.scrollIntoView({ block: 'nearest' });
    } else {
        owner.removeAttribute('aria-activedescendant');
    }
}

const usable = () => open.items.filter((item) => !item.hidden && !item.disabled);

function move(step) {
    const items = usable();
    if (items.length === 0) return;
    const at = items.indexOf(open.active);
    const next = at === -1
        ? (step > 0 ? 0 : items.length - 1)
        : Math.min(Math.max(at + step, 0), items.length - 1);
    setActive(items[next]);
}

function filter(query) {
    const needle = query.trim().toLocaleLowerCase(locale());
    for (const item of open.items) {
        item.hidden = needle !== '' && !item.text.includes(needle);
        item.node.hidden = item.hidden;
    }
    for (const group of open.list.querySelectorAll('.ctl-group')) {
        group.hidden = !group.querySelector('.ctl-option:not([hidden])');
    }
    const items = usable();
    open.empty.hidden = open.items.some((item) => !item.hidden);
    setActive(items.includes(open.active) ? open.active : items[0]);
    open.handle.reposition();
}

function choose(item) {
    if (!open || !item || item.disabled) return;
    const { select } = open;

    if (open.multi) {
        // Tick or untick; the list stays open for the next one.
        const option = select.options[item.index];
        option.selected = !option.selected;
        item.node.setAttribute('aria-selected', option.selected ? 'true' : 'false');
        setActive(item, { scroll: false });
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
        return;
    }
    const changed = select.selectedIndex !== item.index;

    close();
    if (changed) {
        select.selectedIndex = item.index;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
    }
}

function close({ focus = true } = {}) {
    if (!open) return;
    const { anchor, handle } = open;
    open = null;
    handle.close();
    anchor.removeAttribute('data-ctl-open');
    anchor.removeAttribute('aria-activedescendant');
    if (anchor.hasAttribute('aria-expanded')) anchor.setAttribute('aria-expanded', 'false');
    if (focus) anchor.focus({ preventScroll: true });
}

function openSelect(select, anchor = select) {
    closePanel();

    const multi = select.multiple;
    const listId = uid('ctl-list');
    const list = el('div', {
        class: 'ctl-list',
        role: 'listbox',
        id: listId,
        tabindex: '-1',
        'aria-multiselectable': multi ? 'true' : null,
    });
    const items = buildItems(select, list);
    const empty = el('div', { class: 'ctl-empty', text: label('noResults'), hidden: true });
    const selectable = items.filter((item) => !item.disabled);

    let search = null;
    let searchBox = null;
    if (selectable.length >= SEARCH_FROM) {
        search = el('input', {
            class: 'ctl-search-input',
            type: 'text',
            role: 'combobox',
            autocomplete: 'off',
            spellcheck: 'false',
            'aria-expanded': 'true',
            'aria-controls': listId,
            'aria-autocomplete': 'list',
            'aria-label': label('search'),
            placeholder: label('search'),
        });
        searchBox = el('div', { class: 'ctl-search' }, [search]);
    }

    const panel = el('div', { class: multi ? 'ctl-select is-multi' : 'ctl-select' }, [searchBox, list, empty]);
    const state = { select, anchor, multi, panel, list, items, empty, search, active: null, typed: '', typedAt: 0, handle: null };

    // Keep the keyboard focus where it is while the pointer works the list.
    panel.addEventListener('mousedown', (event) => {
        if (event.target !== search) event.preventDefault();
    });
    list.addEventListener('click', (event) => {
        const node = event.target.closest('.ctl-option');
        choose(items.find((item) => item.node === node));
    });
    list.addEventListener('pointermove', (event) => {
        const node = event.target.closest('.ctl-option');
        const item = items.find((entry) => entry.node === node);
        if (item && !item.disabled && item !== state.active) setActive(item, { scroll: false });
    });
    search?.addEventListener('input', () => filter(search.value));
    // Typing in the search box is not a change of the page's own fields.
    for (const type of ['input', 'change']) {
        panel.addEventListener(type, (event) => event.stopPropagation());
    }

    open = state;
    state.handle = openPanel(anchor, panel, {
        matchWidth: true,
        onClose: () => {
            if (open === state) close({ focus: false });
        },
    });
    anchor.setAttribute('data-ctl-open', '');
    if (anchor.hasAttribute('aria-expanded')) anchor.setAttribute('aria-expanded', 'true');

    const first = multi
        ? items.find((item) => select.options[item.index].selected && !item.disabled)
        : items.find((item) => item.index === select.selectedIndex && !item.disabled);
    setActive(first || selectable[0]);
    (search || anchor).focus({ preventScroll: true });
}

function toggle(select, anchor = select) {
    if (open?.select === select) close();
    else openSelect(select, anchor);
}

/** Open or close the list of a select from its own closed field (a multi-select). */
export const toggleSelectList = toggle;

function typeahead(key) {
    const now = Date.now();
    open.typed = now - open.typedAt > 700 ? key : open.typed + key;
    open.typedAt = now;
    const needle = open.typed.toLocaleLowerCase(locale());
    const items = usable();
    // The same letter again steps through the entries that start with it.
    const repeat = needle.length > 1 && [...needle].every((ch) => ch === needle[0]);
    const pool = repeat ? items.filter((item) => item.text.startsWith(needle[0])) : [];
    const match = repeat && pool.length
        ? pool[(pool.indexOf(open.active) + 1) % pool.length]
        : items.find((item) => item.text.startsWith(needle));
    if (match) setActive(match);
}

function onOpenKey(event) {
    const { key } = event;
    const inSearch = event.target === open.search;
    let handled = true;

    if (key === 'ArrowDown') move(1);
    else if (key === 'ArrowUp') move(-1);
    else if (key === 'PageDown') move(PAGE);
    else if (key === 'PageUp') move(-PAGE);
    else if (key === 'Home' && !inSearch) setActive(usable()[0]);
    else if (key === 'End' && !inSearch) setActive(usable().at(-1));
    else if (key === 'Enter') choose(open.active);
    else if (key === ' ' && !inSearch && Date.now() - open.typedAt > 700) choose(open.active);
    else if (key === 'Escape') close();
    else if (key === 'Tab') {
        // Leave from the field itself, so the focus moves on in page order.
        close();
        handled = false;
    } else if (!inSearch && key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        typeahead(key);
    } else {
        handled = false;
    }

    if (handled) {
        event.preventDefault();
        event.stopPropagation();
    }
}

const OPEN_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Enter', ' ', 'F4']);

export function installSelects() {
    let touch = null;

    document.addEventListener('mousedown', (event) => {
        const select = event.target instanceof Element ? event.target.closest('select') : null;
        if (!eligible(select) || event.button !== 0) return;
        event.preventDefault();
        select.focus({ preventScroll: true });
        toggle(select);
    }, true);

    // A tap opens the phone's own picker before any mouse event: take it over.
    document.addEventListener('touchstart', (event) => {
        const select = event.target instanceof Element ? event.target.closest('select') : null;
        const point = event.changedTouches[0];
        touch = eligible(select) && point ? { select, x: point.clientX, y: point.clientY } : null;
    }, { capture: true, passive: true });
    document.addEventListener('touchend', (event) => {
        const start = touch;
        touch = null;
        const point = event.changedTouches[0];
        if (!start || !point || !event.cancelable) return;
        // A drag is a scroll, not a tap.
        if (Math.abs(point.clientX - start.x) > 10 || Math.abs(point.clientY - start.y) > 10) return;
        event.preventDefault();
        start.select.focus({ preventScroll: true });
        toggle(start.select);
    }, { capture: true, passive: false });

    document.addEventListener('keydown', (event) => {
        if (open) {
            if (event.target === open.anchor || open.panel.contains(event.target)) onOpenKey(event);
            return;
        }
        if (!eligible(event.target) || event.ctrlKey || event.metaKey) return;
        if (OPEN_KEYS.has(event.key)) {
            event.preventDefault();
            openSelect(event.target);
        }
    }, true);

    document.addEventListener('focusout', (event) => {
        if (!open || !(event.relatedTarget instanceof Node)) return;
        if (event.relatedTarget === open.anchor || open.panel.contains(event.relatedTarget)) return;
        close({ focus: false });
    });
}
