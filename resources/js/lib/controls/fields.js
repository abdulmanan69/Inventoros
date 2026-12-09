// The app's own closed field for two controls the browser otherwise draws
// whole: a <select multiple> (a tall list box that needs Ctrl+click) and a
// visible <input type="file"> ("Choose File / No file chosen" in the
// browser's language and look).
//
// The real element stays in the page, visually hidden, so forms, v-model,
// labels, `required` and file uploads work unchanged; a field in the app's
// look is placed right after it and drives it. Elements marked data-native,
// and file inputs a page already hides behind its own drop zone, are left
// alone.

import { label } from './labels.js';
import { el } from './panel.js';
import { toggleSelectList } from './select.js';

// real element -> its field
const faces = new Map();

// Only touch the page when something changed: the observer below watches it.
function setText(node, text) {
    if (node.textContent !== text) node.textContent = text;
}

const optionText = (option) => (option.label || option.textContent || '').trim();

// A file input the page hides itself already has its own drop zone.
const hiddenByPage = (input) => input.hidden || getComputedStyle(input).display === 'none';

// --- Multi-select -----------------------------------------------------------

function drawMulti(select, face) {
    const chosen = [...select.selectedOptions].map(optionText).filter(Boolean);
    const text = face.querySelector('.ctl-multi-text');
    const count = face.querySelector('.ctl-multi-count');

    setText(text, chosen.length ? chosen.join(', ') : (select.getAttribute('data-placeholder') || label('choose')));
    text.classList.toggle('is-empty', chosen.length === 0);
    count.hidden = chosen.length < 2;
    setText(count, String(chosen.length));
    count.setAttribute('aria-label', label('selected', { count: chosen.length }));
    face.disabled = select.disabled;
}

function enhanceMulti(select) {
    if (faces.has(select) || select.hasAttribute('data-native')) return;

    const face = el('button', {
        type: 'button',
        class: 'ctl-multi',
        'aria-haspopup': 'listbox',
        'aria-expanded': 'false',
        'aria-label': select.getAttribute('aria-label'),
    }, [
        el('span', { class: 'ctl-multi-text' }),
        el('span', { class: 'ctl-multi-count', hidden: true }),
    ]);
    // A <label for> still names the field.
    const labelIds = [...(select.labels || [])].map((node) => node.id).filter(Boolean).join(' ');
    if (labelIds) face.setAttribute('aria-labelledby', labelIds);

    face.addEventListener('click', () => toggleSelectList(select, face));
    face.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' && !face.hasAttribute('data-ctl-open')) {
            event.preventDefault();
            toggleSelectList(select, face);
        }
    });
    // A click on the label lands on the hidden select: pass it on.
    select.addEventListener('focus', () => face.focus({ preventScroll: true }));
    select.addEventListener('change', () => drawMulti(select, face));

    select.classList.add('ctl-native-hidden');
    select.tabIndex = -1;
    select.after(face);
    faces.set(select, face);
    drawMulti(select, face);
}

// --- File field -------------------------------------------------------------

function drawFile(input, face) {
    const names = [...(input.files || [])].map((file) => file.name);
    const text = face.querySelector('.ctl-file-name');
    const clear = face.querySelector('.ctl-file-clear');

    setText(text, names.length ? names.join(', ') : label('noFileChosen'));
    text.title = names.join(', ');
    text.classList.toggle('is-empty', names.length === 0);
    clear.hidden = names.length === 0 || input.disabled;
    face.querySelector('.ctl-file-button').disabled = input.disabled;
    face.classList.toggle('is-disabled', input.disabled);
}

function acceptsFile(input, file) {
    const accept = (input.getAttribute('accept') || '').split(',').map((part) => part.trim().toLowerCase()).filter(Boolean);
    if (accept.length === 0) return true;
    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();

    return accept.some((rule) => (rule.startsWith('.')
        ? name.endsWith(rule)
        : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule));
}

function enhanceFile(input) {
    if (faces.has(input) || input.hasAttribute('data-native') || hiddenByPage(input)) return;

    const button = el('button', { type: 'button', class: 'ctl-file-button', text: label('chooseFile') });
    const clear = el('button', { type: 'button', class: 'ctl-file-clear', 'aria-label': label('clear'), title: label('clear'), hidden: true });
    const face = el('div', { class: 'ctl-file' }, [button, el('span', { class: 'ctl-file-name' }), clear]);

    button.addEventListener('click', () => input.click());
    clear.addEventListener('click', () => {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        button.focus({ preventScroll: true });
    });
    input.addEventListener('change', () => drawFile(input, face));
    // A click on the label lands on the hidden input: show it on the button.
    input.addEventListener('focus', () => button.focus({ preventScroll: true }));

    // Files can be dropped on the field.
    face.addEventListener('dragover', (event) => {
        if (input.disabled || ![...(event.dataTransfer?.types || [])].includes('Files')) return;
        event.preventDefault();
        face.classList.add('is-over');
    });
    face.addEventListener('dragleave', () => face.classList.remove('is-over'));
    face.addEventListener('drop', (event) => {
        face.classList.remove('is-over');
        if (input.disabled) return;
        event.preventDefault();
        const dropped = [...(event.dataTransfer?.files || [])].filter((file) => acceptsFile(input, file));
        if (dropped.length === 0) return;
        const transfer = new DataTransfer();
        for (const file of input.multiple ? dropped : dropped.slice(0, 1)) transfer.items.add(file);
        input.files = transfer.files;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    input.classList.add('ctl-native-hidden');
    input.tabIndex = -1;
    input.after(face);
    faces.set(input, face);
    drawFile(input, face);
}

// --- Wiring -----------------------------------------------------------------

function redraw(node, face) {
    if (node instanceof HTMLSelectElement) drawMulti(node, face);
    else drawFile(node, face);
}

function enhanceWithin(root) {
    if (!(root instanceof Element)) return;
    const nodes = root.matches('select[multiple],input[type="file"]') ? [root] : [];
    nodes.push(...root.querySelectorAll('select[multiple],input[type="file"]'));
    for (const node of nodes) {
        if (node instanceof HTMLSelectElement) enhanceMulti(node);
        else enhanceFile(node);
    }
}

/** Bring every field in line with its element (a page may change it silently). */
export function refreshFields() {
    for (const [node, face] of faces) {
        if (!node.isConnected) {
            // The page removed the element: its field goes with it.
            face.remove();
            faces.delete(node);
        } else {
            if (!face.isConnected || node.nextSibling !== face) node.after(face);
            redraw(node, face);
        }
    }
}

export function installFields() {
    enhanceWithin(document.documentElement);

    let queued = false;
    new MutationObserver((records) => {
        for (const record of records) {
            for (const node of record.addedNodes) enhanceWithin(node);
        }
        // Options, the disabled state or the selection may have changed too.
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            refreshFields();
        });
    }).observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled', 'multiple'],
    });

    // A form that clears itself after saving sets the element without an event.
    document.addEventListener('inertia:finish', () => requestAnimationFrame(refreshFields));
    document.addEventListener('reset', () => requestAnimationFrame(refreshFields));
}
