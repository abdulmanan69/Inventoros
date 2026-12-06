import Station from './Station.vue';
import en from './locales/en.json';

export default function setup(plugin) {
    plugin.i18n.addMessages('en', en);
    plugin.registerPage('Station', Station);
}
