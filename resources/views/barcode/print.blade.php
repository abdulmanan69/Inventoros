<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Print Barcode - {{ $product->name }}</title>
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
            display: flex;
            flex-direction: column;
            background: #f3f4f6;
            color: #111827;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        }

        /* Toolbar (screen only) */
        .toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 12px 16px;
            padding: 12px 20px;
            background: #fff;
            border-bottom: 1px solid #e5e7eb;
        }

        .toolbar-title {
            min-width: 0;
            margin-right: auto;
        }

        .toolbar-title h1 {
            margin: 0;
            font-size: 15px;
            font-weight: 600;
        }

        .toolbar-title p {
            display: flex;
            gap: 4px;
            max-width: 52ch;
            margin: 2px 0 0;
            color: #6b7280;
            font-size: 12px;
            white-space: nowrap;
        }

        .toolbar-title .name {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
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
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
            padding: 32px 20px;
        }

        .hint {
            max-width: 52ch;
            margin: 0;
            color: #6b7280;
            font-size: 12px;
            line-height: 1.5;
            text-align: center;
        }

        /* The label itself: 2.5in x 1in, the same on screen and on paper */
        .barcode-label {
            width: 2.5in;
            height: 1in;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 0.06in 0.1in;
            overflow: hidden;
            background: #fff;
            color: #000;
            font-family: Arial, Helvetica, sans-serif;
            text-align: center;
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

        @media screen {
            /* Enlarged preview; prints at real size */
            .barcode-label {
                zoom: 2;
                border-radius: 2px;
                box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.08);
            }
        }

        @media screen and (max-width: 560px) {
            .barcode-label {
                zoom: 1.3;
            }
        }

        /* Print rules come last so they win over the screen rules above. */
        @page {
            size: 2.5in 1in;
            margin: 0;
        }

        @media print {
            html,
            body {
                width: 2.5in;
                height: 1in;
                min-height: 0;
                overflow: hidden;
                background: #fff;
            }

            body {
                display: block;
            }

            .no-print {
                display: none !important;
            }

            .stage {
                display: block;
                padding: 0;
            }

            .barcode-label {
                break-inside: avoid;
                page-break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <header class="toolbar no-print">
        <div class="toolbar-title">
            <h1>Print label</h1>
            <p><span class="name" title="{{ $product->name }}">{{ $product->name }}</span><span>&middot; {{ $type->label() }}</span></p>
        </div>

        <form method="GET" action="{{ route('products.barcode.print', $product) }}" class="type-picker" id="barcode-type-form">
            <label for="barcode-type">Barcode type</label>
            <select id="barcode-type" name="type">
                <option value="auto" @selected($selectedType === 'auto')>Product default</option>
                @foreach($types as $option)
                    {{-- Types this code cannot be printed as are greyed out: picking one would be a 422. --}}
                    <option value="{{ $option->value }}" @selected($selectedType === $option->value) @disabled(! $option->isValid($code))>{{ $option->label() }}@if(! $option->isValid($code)) (not valid for this code)@endif</option>
                @endforeach
            </select>
            <button type="submit" class="btn">Apply</button>
        </form>

        <button id="barcode-print-btn" type="button" class="btn btn-primary">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Barcode
        </button>
    </header>

    <main class="stage">
        <div class="barcode-label">
            <div class="product-name" title="{{ $product->name }}">{{ $product->name }}</div>
            @if($code !== (string) $product->sku)
                <div class="product-sku">SKU: {{ $product->sku }}</div>
            @endif
            <div class="barcode-container">
                {!! $barcode !!}
            </div>
            <div class="barcode-number">{{ $code }}</div>
        </div>

        <p class="hint no-print">
            Label size 2.5 &times; 1 in (63.5 &times; 25.4 mm). In the print dialog pick your label printer,
            set Margins to <strong>None</strong> and Scale to <strong>100%</strong>.
        </p>
    </main>

    <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
        document.getElementById('barcode-print-btn')?.addEventListener('click', function () {
            window.print();
        });
        document.getElementById('barcode-type')?.addEventListener('change', function () {
            document.getElementById('barcode-type-form')?.submit();
        });
    </script>
</body>
</html>
