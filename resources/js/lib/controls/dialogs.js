// The app's own confirm, alert and prompt boxes, in place of the browser's.
//
//     if (!await confirmDialog(question, { danger: true })) return;
//     await alertDialog(message);
//     const name = await promptDialog(question, { value: current });
//
// Built on the native <dialog> element: it traps focus, closes on Escape and
// makes the page behind it inert without any script of ours.

import { label } from './labels.js';
import { closePanel, el, uid } from './panel.js';

/**
 * @param {'confirm'|'alert'|'prompt'} kind
 * @param {string} message
 * @param {object} options
 * @returns {Promise<boolean|string|null|undefined>}
 */
function show(kind, message, options = {}) {
    return new Promise((resolve) => {
        closePanel();

        const danger = options.danger === true;
        const textId = uid('ctl-dialog-text');
        const titleId = options.title ? uid('ctl-dialog-title') : null;

        let field = null;
        if (kind === 'prompt') {
            field = el('input', {
                class: 'ctl-dialog-input',
                type: options.type === 'number' ? 'text' : (options.type || 'text'),
                inputmode: options.type === 'number' ? 'decimal' : null,
                autocomplete: 'off',
                'aria-labelledby': titleId || textId,
                placeholder: options.placeholder || null,
                autofocus: true,
            });
            field.value = options.value == null ? '' : String(options.value);
        }

        // A destructive question puts the focus on the safe answer.
        // Not a submit button: Enter in the text field must mean "OK".
        const cancel = kind === 'alert' ? null : el('button', {
            type: 'button',
            class: 'ctl-btn',
            text: options.cancelText || label('cancel'),
            autofocus: kind === 'confirm' && danger,
        });
        const accept = el('button', {
            type: 'submit',
            value: 'ok',
            class: `ctl-btn ${danger ? 'is-danger' : 'is-primary'}`,
            text: options.confirmText || label(kind === 'confirm' ? 'confirm' : 'ok'),
            autofocus: kind === 'alert' || (kind === 'confirm' && !danger),
        });

        const form = el('form', { method: 'dialog', class: 'ctl-dialog-form' }, [
            el('div', { class: 'ctl-dialog-body' }, [
                el('div', { class: `ctl-dialog-icon ${danger ? 'is-danger' : ''}`, 'aria-hidden': 'true' }),
                el('div', { class: 'ctl-dialog-copy' }, [
                    options.title ? el('h2', { class: 'ctl-dialog-title', id: titleId, text: options.title }) : null,
                    el('p', { class: 'ctl-dialog-text', id: textId, text: String(message ?? '') }),
                    field,
                ]),
            ]),
            el('div', { class: 'ctl-dialog-actions' }, [cancel, accept]),
        ]);

        const dialog = el('dialog', {
            class: 'ctl-dialog',
            'aria-labelledby': titleId || textId,
            'aria-describedby': titleId ? textId : null,
            // Chrome/Edge: a click outside closes it too.
            closedby: kind === 'alert' ? 'closerequest' : 'any',
        }, [form]);

        cancel?.addEventListener('click', () => dialog.close('cancel'));
        // Typing in the box is not a change of the page's own fields.
        for (const type of ['input', 'change']) {
            dialog.addEventListener(type, (event) => event.stopPropagation());
        }
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog && kind !== 'alert') dialog.close('cancel');
        });
        dialog.addEventListener('close', () => {
            const accepted = dialog.returnValue === 'ok';
            dialog.remove();
            if (kind === 'confirm') resolve(accepted);
            else if (kind === 'prompt') resolve(accepted ? field.value : null);
            else resolve(undefined);
        });

        document.body.appendChild(dialog);
        dialog.showModal();
        field?.select();
    });
}

/** Ask a yes/no question. Resolves true when confirmed. */
export const confirmDialog = (message, options) => show('confirm', message, options);

/** Show a message with one button. */
export const alertDialog = (message, options) => show('alert', message, options);

/** Ask for a line of text. Resolves the text, or null when cancelled. */
export const promptDialog = (message, options) => show('prompt', message, options);
