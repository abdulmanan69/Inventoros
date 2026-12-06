<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';

// html5-qrcode is ~200 KB minified. It only runs when the user
// actually opens the scanner modal, so the import is deferred to
// startScanner() — keeps it out of the initial page bundle on every
// page that mounts this component (Products/Index,
// PurchaseOrders/Create, PurchaseOrders/Receive,
// StockAdjustments/Create).

const props = defineProps({
    enabled: {
        type: Boolean,
        default: false,
    },
    width: {
        type: Number,
        default: 300,
    },
    height: {
        type: Number,
        default: 200,
    },
});

const emit = defineEmits(['scan', 'error', 'started', 'stopped']);

const scannerElementId = 'barcode-scanner-' + Math.random().toString(36).substring(7);
const html5QrCode = ref(null);
const isScanning = ref(false);
const lastScanTime = ref(0);
const debounceMs = 1500; // Prevent duplicate scans

// Native path (BarcodeDetector, e.g. Chrome on Android): we own the stream.
const videoEl = ref(null);
const useNative = ref(false);
let stream = null;
let detectTimer = null;
let starting = false;

// The fallback decoder reads a canvas the size of its element, so a
// 300px box leaves too few pixels per bar for dense 1D codes. It is
// rendered this many times larger and scaled back down with CSS.
const FALLBACK_SCALE = 3;

// A sharp, high resolution frame matters more than frame rate for 1D codes.
const videoConstraints = {
    facingMode: { ideal: 'environment' },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
};

const NATIVE_FORMATS = [
    'code_128', 'code_39', 'code_93', 'codabar', 'ean_13', 'ean_8',
    'itf', 'upc_a', 'upc_e', 'qr_code', 'data_matrix', 'pdf417',
];

const handleDecoded = (text) => {
    const now = Date.now();
    if (text && now - lastScanTime.value > debounceMs) {
        lastScanTime.value = now;
        emit('scan', text);
    }
};

const nativeFormats = async () => {
    if (typeof window === 'undefined' || !('BarcodeDetector' in window)) return [];
    try {
        const supported = await window.BarcodeDetector.getSupportedFormats();
        return NATIVE_FORMATS.filter((format) => supported.includes(format));
    } catch {
        return [];
    }
};

const startNative = async (formats) => {
    stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
    const [track] = stream.getVideoTracks();
    // Best effort: keep refocusing as the label moves closer.
    track?.applyConstraints?.({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});

    useNative.value = true;
    await nextTick();
    const video = videoEl.value;
    video.srcObject = stream;
    await video.play();

    const detector = new window.BarcodeDetector({ formats });
    // Read every camera frame as it arrives, never two at once.
    const activeStream = stream;
    const nextFrame = (callback) => (video.requestVideoFrameCallback
        ? video.requestVideoFrameCallback(callback)
        : (detectTimer = setTimeout(callback, 30)));
    const readFrame = async () => {
        if (stream !== activeStream) return;
        if (video.readyState >= 2) {
            try {
                const codes = await detector.detect(video);
                if (codes.length) handleDecoded(codes[0].rawValue);
            } catch {
                // A frame that cannot be read is not an error.
            }
        }
        if (stream === activeStream) nextFrame(readFrame);
    };
    nextFrame(readFrame);
};

const startFallback = async () => {
    // Lazy-load html5-qrcode on first scanner start. Vite emits a
    // separate chunk that only downloads when the user opens the
    // camera, not when any page that mounts this component renders.
    const { Html5Qrcode, Html5QrcodeSupportedFormats: F } = await import('html5-qrcode');
    html5QrCode.value = new Html5Qrcode(scannerElementId, {
        formatsToSupport: [
            F.CODE_128, F.CODE_39, F.CODE_93, F.CODABAR, F.EAN_13, F.EAN_8,
            F.ITF, F.UPC_A, F.UPC_E, F.QR_CODE, F.DATA_MATRIX, F.PDF_417,
        ],
        verbose: false,
    });

    // No qrbox: the whole frame is decoded, at the enlarged element size.
    await html5QrCode.value.start(
        { facingMode: 'environment' },
        { fps: 30, videoConstraints },
        handleDecoded,
        () => {
            // Scanning in progress - ignore per-frame misses
        }
    );
};

const startScanner = async () => {
    if (isScanning.value || starting || !props.enabled) return;
    starting = true;

    try {
        const formats = await nativeFormats();
        if (formats.length) {
            await startNative(formats);
        } else {
            await startFallback();
        }

        isScanning.value = true;
        emit('started');
        // Closed while the camera was still starting.
        if (!props.enabled) {
            starting = false;
            await stopScanner();
        }
    } catch (err) {
        releaseNative();
        emit('error', err.message || 'Failed to start scanner');
    } finally {
        starting = false;
    }
};

const releaseNative = () => {
    clearTimeout(detectTimer);
    detectTimer = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (videoEl.value) videoEl.value.srcObject = null;
    useNative.value = false;
};

const stopScanner = async () => {
    if (!isScanning.value) return;

    try {
        if (useNative.value) {
            releaseNative();
        } else if (html5QrCode.value) {
            await html5QrCode.value.stop();
            html5QrCode.value.clear();
        }
        isScanning.value = false;
        emit('stopped');
    } catch (err) {
        console.error('Error stopping scanner:', err);
    }
};

watch(() => props.enabled, (newVal) => {
    if (newVal) {
        startScanner();
    } else {
        stopScanner();
    }
});

onMounted(() => {
    if (props.enabled) {
        startScanner();
    }
});

onUnmounted(() => {
    stopScanner();
});

defineExpose({
    start: startScanner,
    stop: stopScanner,
    isScanning,
});
</script>

<template>
    <div class="barcode-scanner">
        <div :style="{ width: width + 'px', height: height + 'px' }" class="scanner-container">
            <video v-show="useNative" ref="videoEl" class="scanner-video" playsinline muted></video>
            <div
                v-show="!useNative"
                :id="scannerElementId"
                class="scanner-fallback"
                :style="{ width: width * FALLBACK_SCALE + 'px', transform: `scale(${1 / FALLBACK_SCALE})` }"
            ></div>
            <div class="scanner-guide" aria-hidden="true"></div>
        </div>
    </div>
</template>

<style scoped>
.barcode-scanner {
    display: flex;
    justify-content: center;
    align-items: center;
}

.scanner-container {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background-color: #000;
}

.scanner-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.scanner-fallback {
    transform-origin: top left;
}

/* Aim line: hold the barcode along it */
.scanner-guide {
    position: absolute;
    left: 8%;
    right: 8%;
    top: 50%;
    height: 2px;
    background: rgba(239, 68, 68, 0.85);
    pointer-events: none;
}

:deep(#qr-shaded-region) {
    border-color: rgba(59, 130, 246, 0.5) !important;
}

:deep(video) {
    border-radius: 8px;
}
</style>
