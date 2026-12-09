// One floating panel at a time, anchored to a field: the list of a dropdown,
// the calendar of a date field.
//
// The panel is put in the browser's top layer (the Popover API) so nothing
// clips it, and inside the open modal dialog when the field is in one: a
// modal dialog makes everything outside it inert.

let current = null;

const GAP = 4;
const MARGIN = 8;

function place(anchor, panel, matchWidth) {
    const rect = anchor.getBoundingClientRect();
    const viewWidth = document.documentElement.clientWidth;
    const viewHeight = window.innerHeight;

    if (matchWidth) panel.style.minWidth = `${Math.round(rect.width)}px`;
    panel.style.maxHeight = '';

    const below = viewHeight - rect.bottom - GAP - MARGIN;
    const above = rect.top - GAP - MARGIN;
    const height = panel.offsetHeight;
    const up = height > below && above > below;
    const room = Math.max(up ? above : below, 120);

    panel.style.maxHeight = `${Math.round(room)}px`;
    const shown = Math.min(height, room);
    const top = up ? rect.top - GAP - shown : rect.bottom + GAP;

    const width = panel.offsetWidth;
    const rtl = getComputedStyle(anchor).direction === 'rtl';
    let left = rtl ? rect.right - width : rect.left;
    left = Math.min(Math.max(left, MARGIN), Math.max(viewWidth - width - MARGIN, MARGIN));

    panel.style.top = `${Math.round(Math.max(top, MARGIN))}px`;
    panel.style.left = `${Math.round(left)}px`;
    panel.dataset.side = up ? 'top' : 'bottom';
}

/** Close the open panel, if any. */
export function closePanel() {
    current?.close();
}

export const openAnchor = () => current?.anchor || null;

/**
 * Show `panel` next to `anchor`.
 *
 * @param {HTMLElement} anchor
 * @param {HTMLElement} panel
 * @param {{ matchWidth?: boolean, onClose?: () => void }} [options]
 * @returns {{ close: () => void, reposition: () => void }}
 */
export function openPanel(anchor, panel, { matchWidth = false, onClose } = {}) {
    closePanel();

    const host = anchor.closest('dialog[open]') || document.body;
    panel.classList.add('ctl-panel');
    host.appendChild(panel);

    if (typeof panel.showPopover === 'function') {
        panel.setAttribute('popover', 'manual');
        try {
            panel.showPopover();
        } catch {
            panel.removeAttribute('popover');
        }
    }

    const reposition = () => {
        if (!anchor.isConnected) {
            close();
            return;
        }
        place(anchor, panel, matchWidth);
    };

    const onPointerDown = (event) => {
        if (panel.contains(event.target) || anchor.contains(event.target)) return;
        close();
    };
    const onScroll = (event) => {
        if (event.target instanceof Node && panel.contains(event.target)) return;
        reposition();
    };

    let closed = false;
    function close() {
        if (closed) return;
        closed = true;
        document.removeEventListener('pointerdown', onPointerDown, true);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', reposition);
        panel.remove();
        if (current === handle) current = null;
        onClose?.();
    }

    const handle = { anchor, close, reposition };
    current = handle;

    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', reposition);

    reposition();

    return handle;
}

let counter = 0;
export const uid = (prefix) => `${prefix}-${++counter}`;

/** Create an element: el('div', { class: 'x', text: 'Hi' }, [children]). */
export function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of children) {
        if (child) node.appendChild(child);
    }

    return node;
}
