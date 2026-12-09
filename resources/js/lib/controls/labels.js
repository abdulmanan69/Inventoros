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
    chooseFile: 'Choose file',
    noFileChosen: 'No file chosen',
    choose: 'Select',
    selected: '{count} selected',
};

let translate = null;
let currentLocale = () => 'en';

export function configureLabels({ t, locale } = {}) {
    if (t) translate = t;
    if (locale) currentLocale = locale;
}

/** A word from the `common` translations. */
export function label(key, params = undefined) {
    const path = `common.${key}`;
    let text = null;
    try {
        text = translate ? translate(path, params) : null;
    } catch {
        text = null;
    }
    if (text && text !== path) return text;

    return (FALLBACK[key] || key).replace(/\{(\w+)\}/g, (_, name) => params?.[name] ?? '');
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
