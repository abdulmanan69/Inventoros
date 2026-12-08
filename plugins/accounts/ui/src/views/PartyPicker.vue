<script setup>
/** Search box that picks a customer, supplier or employee. */
import { ref, watch } from 'vue';
import { get } from '../store.js';

const props = defineProps({
    modelValue: { type: Object, default: null },
    types: { type: Array, default: () => ['customer', 'supplier', 'employee'] },
    placeholder: { type: String, default: 'Search by name' },
});
const emit = defineEmits(['update:modelValue']);

const type = ref(props.modelValue?.type || props.types[0]);
const term = ref(props.modelValue?.name || '');
const options = ref([]);
const open = ref(false);
let timer = null;

watch(() => props.modelValue, (value) => {
    term.value = value?.name || '';
    if (value?.type) {
        type.value = value.type;
    }
});

watch(() => props.types, (types) => {
    if (!types.includes(type.value)) {
        type.value = types[0];
        clear();
    }
});

async function search() {
    const result = await get('parties', { type: type.value, q: term.value });
    options.value = result.ok ? result.data : [];
    open.value = true;
}

function typed() {
    if (props.modelValue) {
        emit('update:modelValue', null);
    }
    clearTimeout(timer);
    timer = setTimeout(search, 250);
}

function pick(option) {
    emit('update:modelValue', option);
    term.value = option.name;
    open.value = false;
}

function clear() {
    term.value = '';
    options.value = [];
    emit('update:modelValue', null);
}

function changeType() {
    clear();
}

function close() {
    setTimeout(() => { open.value = false; }, 150);
}
</script>

<template>
    <div class="acc-row" style="flex-wrap: nowrap; gap: 6px;">
        <select
            v-if="types.length > 1"
            v-model="type"
            class="acc-select"
            style="width: 110px; flex-shrink: 0;"
            aria-label="Party type"
            @change="changeType"
        >
            <option v-for="entry in types" :key="entry" :value="entry">
                {{ entry.charAt(0).toUpperCase() + entry.slice(1) }}
            </option>
        </select>
        <div class="acc-picker" style="flex: 1; min-width: 0;">
            <input
                v-model="term"
                type="text"
                class="acc-input"
                :placeholder="placeholder"
                autocomplete="off"
                @input="typed"
                @focus="search"
                @blur="close"
            >
            <ul v-if="open && options.length" class="acc-picker-list">
                <li v-for="option in options" :key="option.id">
                    <button type="button" @mousedown.prevent="pick(option)">{{ option.name }}</button>
                </li>
            </ul>
        </div>
    </div>
</template>
