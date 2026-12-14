import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createApp, h } from 'vue';
import { ZiggyVue } from 'ziggy-js';
import i18n, { applyServerLocale, initializeLocale, loadLocaleMessages } from './i18n';
import { applyRegionalProp } from './lib/formatSettings';
import { applyActiveOrganization, withOrganizationHeader } from './lib/activeOrganization';
import { installControls, refreshDateFields } from './lib/controls';
import { installPluginRuntime, loadPluginAssets, resolveRuntimePage } from './plugins/runtime';
import { registerWorker, syncPush } from './lib/push';

const appName = document.querySelector('meta[name="application-name"]')?.content || 'Inventoros';

// The service worker that shows push notifications; a device with push on
// keeps its subscription known to the server.
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => registerWorker());
    // Every page change, so the device follows whoever is signed in on it now.
    router.on('navigate', (event) => syncPush(event.detail.page?.props?.auth?.user?.id));
}

// window.Inventoros: Vue plus the plugin SDK, for pre-built plugin bundles
// that are imported at runtime (see ./plugins/runtime.js).
installPluginRuntime();

// The app's own dropdown lists, calendars and confirm boxes, on every screen
// (core and plugins) in place of the browser's.
installControls({ t: (key, params) => (params ? i18n.global.t(key, params) : i18n.global.t(key)), locale: () => i18n.global.locale.value });

// Glob patterns for pages
const pages = import.meta.glob('./Pages/**/*.vue');
const pluginPages = import.meta.glob('../../plugins/*/resources/js/Pages/**/*.vue');

createInertiaApp({
    title: (title) => title ? `${title} - ${appName}` : appName,
    resolve: async (name, page) => {
        // Keep the current page usable while a newly selected/server-resolved
        // catalog downloads. The navigation then renders in one language.
        await loadLocaleMessages(page?.props?.locale).catch(() => {});
        // Check if this is a plugin page (format: Plugin::PluginName/PagePath)
        if (name.startsWith('Plugin::')) {
            // A page registered by a runtime plugin bundle.
            const runtimePage = await resolveRuntimePage(name, page);
            if (runtimePage) {
                return runtimePage;
            }

            const [, pluginPath] = name.split('::');
            const [pluginName, ...pagePath] = pluginPath.split('/');
            const pageName = pagePath.join('/');
            const path = `../../plugins/${pluginName}/resources/js/Pages/${pageName}.vue`;

            if (pluginPages[path]) {
                return pluginPages[path]();
            }

            // Fallback: try to resolve from main pages
            console.warn(`Plugin page not found: ${path}, falling back to main pages`);
        }

        // Default: resolve from main pages
        return resolvePageComponent(
            `./Pages/${name}.vue`,
            pages,
        );
    },
    async setup({ el, App, props, plugin }) {
        // Keep vue-i18n on the locale the server resolved, including after a
        // visit that changed it (saving the language preference).
        await initializeLocale(props.initialPage?.props?.locale);
        router.on('navigate', (event) => applyServerLocale(event.detail.page.props.locale).catch(() => {}));

        // Money and dates follow the organization's regional settings.
        applyRegionalProp(props.initialPage?.props?.regional);
        router.on('navigate', (event) => {
            applyRegionalProp(event.detail.page.props.regional);
            refreshDateFields();
        });

        // Send the organization each page was rendered for with every
        // request, so a stale tab cannot write into another organization.
        applyActiveOrganization(props.initialPage?.props?.auth);
        router.on('navigate', (event) => applyActiveOrganization(event.detail.page.props.auth));
        router.on('before', (event) => {
            event.detail.visit.headers = withOrganizationHeader(event.detail.visit.headers);
        });

        // Import the UI bundles of active plugins, and any newly activated one.
        loadPluginAssets(props.initialPage?.props?.pluginAssets);
        router.on('navigate', (event) => loadPluginAssets(event.detail.page.props.pluginAssets));

        return createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(ZiggyVue)
            .use(i18n)
            .mount(el);
    },
    progress: {
        color: '#4B5563',
    },
});
