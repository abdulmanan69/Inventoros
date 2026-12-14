import Dispatch from './Dispatch.vue';
import './styles.css';

export default function setup(plugin) {
    plugin.i18n.addMessages('en', { title: 'Dispatch' });
    plugin.registerPage('Dispatch', Dispatch);
}
