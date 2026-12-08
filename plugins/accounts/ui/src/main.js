import Accounts from './Accounts.vue';
import './styles.css';

export default function setup(plugin) {
    plugin.i18n.addMessages('en', { title: 'Accounts' });
    plugin.registerPage('Accounts', Accounts);
}
