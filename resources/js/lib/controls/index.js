// The app draws its own form controls: dropdown lists, multi-selects, file
// fields, calendars and clocks, and confirm/alert/prompt boxes, all in the app's look (resources/css/
// controls.css) instead of the browser's. Installed once from app.js; it
// works on the whole document, so plugin screens are covered too.

import { installDatePickers, refreshDateFields } from './datepicker.js';
import { alertDialog } from './dialogs.js';
import { installFields } from './fields.js';
import { configureLabels } from './labels.js';
import { closePanel } from './panel.js';
import { installSelects } from './select.js';

let installed = false;

/**
 * @param {{ t?: (key: string) => string, locale?: () => string }} [options]
 */
export function installControls(options = {}) {
    configureLabels(options);
    if (installed || typeof document === 'undefined') return;
    installed = true;

    installSelects();
    installDatePickers();
    installFields();

    // Any alert() left in the app or in a plugin shows the app's own box.
    window.alert = (message) => {
        alertDialog(message);
    };

    // A page change closes an open list or calendar.
    document.addEventListener('inertia:start', closePanel);
}

export { refreshDateFields };
export { alertDialog, confirmDialog, promptDialog } from './dialogs.js';
