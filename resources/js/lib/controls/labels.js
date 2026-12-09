// The few words the custom controls show. The app passes its translator in
// (see ./index.js); English is the fallback, as everywhere else.

const FALLBACK = {
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    ok: 'OK',
    close: 'Close',
    clear: 'Clear',
    search: 'Search',
    noResults: 'No results found',
    previous: 'Previous',
    next: 'Next',
};

let translate = null;
let currentLocale = () => 'en';

export function configureLabels({ t, locale } = {}) {
    if (t) translate = t;
    if (locale) currentLocale = locale;
}

/** A word from the `common` translations. */
export function label(key) {
    const path = `common.${key}`;
    let text = null;
    try {
        text = translate ? translate(path) : null;
    } catch {
        text = null;
    }

    return text && text !== path ? text : FALLBACK[key] || key;
}

export const locale = () => currentLocale() || 'en';

/** "Today" in the current language, from the browser's own data. */
export function todayLabel() {
    try {
        const text = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(0, 'day');
        return text.charAt(0).toLocaleUpperCase(locale()) + text.slice(1);
    } catch {
        return 'Today';
    }
}
