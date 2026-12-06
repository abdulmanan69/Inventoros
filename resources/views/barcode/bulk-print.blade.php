<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Print Barcodes ({{ count($barcodes) }} items)</title>
    <style>
        * {
            box-sizing: border-box;
        }

        html,
        body {
            margin: 0;
        }

        body {
            min-height: 100vh;
            background: #f3f4f6;
            color: #111827;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        }

        /* Toolbar (screen only) */
        .toolbar {
            position: sticky;
            top: 0;
            z-index: 1;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 12px 16px;
            padding: 12px 20px;
            background: #fff;
            border-bottom: 1px solid #e5e7eb;
        }

        .toolbar h1 {
            margin: 0 auto 0 0;
            font-size: 15px;
            font-weight: 600;
        }

        .type-picker {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #374151;
            font-size: 13px;
        }

        .type-picker select,
        .btn {
            height: 34px;
            border-radius: 6px;
            font-family: inherit;
            font-size: 13px;
        }

        .type-picker select {
            padding: 0 10px;
            border: 1px solid #d1d5db;
            background: #fff;
            color: #111827;
        }

        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 0 14px;
            border: 1px solid #d1d5db;
            background: #fff;
            color: #111827;
            font-weight: 500;
            cursor: pointer;
        }

        .btn:hover {
            background: #f9fafb;
        }

        .btn-primary {
            border-color: #1e3a8a;
            background: #1e3a8a;
            color: #fff;
        }

        .btn-primary:hover {
            background: #1e40af;
        }

        .btn:focus-visible,
        .type-picker select:focus-visible {
            outline: 2px solid #2563eb;
            outline-offset: 2px;
        }

        .stage {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            padding: 28px 16px 40px;
        }

        .hint {
            max-width: 60ch;
            margin: 0;
            color: #6b7280;
            font-size: 12px;
            line-height: 1.5;
            text-align: center;
        }

        /* A sheet preview the width of A4 */
        .sheet {
            width: 100%;
            max-width: 8.27in;
            padding: 0.4in;
            background: #fff;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .barcode-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        /* Each label is 1in tall; dashed edges are cut lines */
        .barcode-label {
            height: 1in;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 0.06in 0.1in;
            overflow: hidden;
            border: 1px dashed #c4c4c4;
            margin: 0 -1px -1px 0;
            background: #fff;
            color: #000;
            font-family: Arial, Helvetica, sans-serif;
            text-align: center;
            break-inside: avoid;
            page-break-inside: avoid;
        }

        .product-name {
            width: 100%;
            overflow: hidden;
            font-size: 8pt;
            font-weight: 700;
            line-height: 1.15;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .product-sku {
            font-size: 6.5pt;
            line-height: 1.15;
            color: #333;
        }

        .barcode-container {
            flex: 1 1 auto;
            min-height: 0;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1px 0;
        }

        .barcode-container svg {
            display: block;
            width: 100%;
            height: 100%;
        }

        .barcode-number {
            font-size: 7.5pt;
            font-weight: 700;
            line-height: 1.1;
            letter-spacing: 0.02em;
        }

        .fallback-note {
            font-size: 6pt;
            color: #b45309;
        }

        .empty-message {
            padding: 40px;
            color: #6b7280;
            text-align: center;
        }

        /* Print rules come last so they win over the screen rules above. */
        @page {
            size: auto;
            margin: 0.4in;
        }

        @media print {
            body {
                min-height: 0;
                background: #fff;
            }

            .no-print {
                display: none !important;
            }

            .stage {
                display: block;
                padding: 0;
            }

            .sheet {
                max-width: none;
                padding: 0;
                box-shadow: none;
            }
        }
    </style>
</head>
<body>
    <header class="toolbar no-print">
        <h1>Print {{ count($barcodes) }} Barcode{{ count($barcodes) > 1 ? 's' : '' }}</h1>

        <form method="GET" action="{{ route('products.barcode.bulk-print') }}" class="type-picker" id="barcode-type-form">
            <input type="hidden" name="ids" value="{{ $ids }}">
            <label for="barcode-type">Barcode type</label>
            <select id="barcode-type" name="type">
                <option value="auto" @selected($selectedType === 'auto')>Product default</option>
                @foreach($types as $option)
                    <option value="{{ $option->value }}" @selected($selectedType === $option->value)>{{ $option->label() }}</option>
                @endforeach
            </select>
            <button type="submit" class="btn">Apply</button>
        </form>

        <button id="bulk-print-btn" type="button" class="btn btn-primary">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print All
        </button>
        <button id="bulk-close-btn" type="button" class="btn">Close</button>
    </header>

    <main class="stage">
        @if(count($barcodes) > 0)
            <p class="hint no-print">
                Prints on your normal paper (A4 or Letter), 3 labels per row. Cut along the dashed lines.
                In the print dialog set Scale to <strong>100%</strong>.
            </p>
            <div class="sheet">
                <div class="barcode-grid">
                    @foreach($barcodes as $item)
                        <div class="barcode-label">
                            <div class="product-name" title="{{ $item['product']->name }}">{{ $item['product']->name }}</div>
                            @if($item['code'] !== (string) $item['product']->sku)
                                <div class="product-sku">SKU: {{ $item['product']->sku }}</div>
                            @endif
                            <div class="barcode-container">
                                {!! $item['barcode'] !!}
                            </div>
                            <div class="barcode-number">{{ $item['code'] }}</div>
                            @if($item['fallback'])
                                <div class="fallback-note no-print" title="This value is not valid for the chosen type">Kept {{ $item['type']->label() }}</div>
                            @endif
                        </div>
                    @endforeach
                </div>
            </div>
        @else
            <div class="empty-message">
                <p>No barcodes to print. Please select products with barcodes or SKUs.</p>
            </div>
        @endif
    </main>

    <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
        document.getElementById('bulk-print-btn')?.addEventListener('click', function () {
            window.print();
        });
        document.getElementById('bulk-close-btn')?.addEventListener('click', function () {
            window.close();
        });
        document.getElementById('barcode-type')?.addEventListener('change', function () {
            document.getElementById('barcode-type-form')?.submit();
        });
    </script>
</body>
</html>
