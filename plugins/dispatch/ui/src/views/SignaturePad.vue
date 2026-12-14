<script setup>
/**
 * A box the receiver signs in with a finger. Gives a small PNG (data URL)
 * through v-model, or an empty string while nothing is drawn.
 */
import { onMounted, ref } from 'vue';

defineProps({ modelValue: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);

const canvas = ref(null);
let context = null;
let drawing = false;
let drawn = false;

function point(event) {
    const box = canvas.value.getBoundingClientRect();
    return {
        x: (event.clientX - box.left) * (canvas.value.width / box.width),
        y: (event.clientY - box.top) * (canvas.value.height / box.height),
    };
}

function blank() {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.value.width, canvas.value.height);
}

function start(event) {
    event.preventDefault();
    canvas.value.setPointerCapture?.(event.pointerId);
    drawing = true;
    const { x, y } = point(event);
    context.beginPath();
    context.moveTo(x, y);
    // A tap leaves a dot.
    context.lineTo(x + 0.1, y + 0.1);
    context.stroke();
}

function move(event) {
    if (!drawing) {
        return;
    }
    event.preventDefault();
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
    drawn = true;
}

function end() {
    if (!drawing) {
        return;
    }
    drawing = false;
    if (drawn) {
        emit('update:modelValue', canvas.value.toDataURL('image/png'));
    }
}

function clear() {
    drawn = false;
    blank();
    emit('update:modelValue', '');
}

onMounted(() => {
    context = canvas.value.getContext('2d');
    context.lineWidth = 2.5;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = '#111111';
    blank();
});
</script>

<template>
    <div class="dsp-sign">
        <canvas
            ref="canvas"
            width="600"
            height="200"
            class="dsp-sign-box"
            role="img"
            aria-label="Signature box: sign here with a finger"
            @pointerdown="start"
            @pointermove="move"
            @pointerup="end"
            @pointercancel="end"
            @pointerleave="end"
        ></canvas>
        <button type="button" class="dsp-btn dsp-btn-small" style="margin-top: 6px;" @click="clear">Clear signature</button>
    </div>
</template>
