<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Receipt {{ $order->order_number }}</title>
    @php
        $cur = $order->currency ?? '';
        // The shop's own time zone (Settings > Organization), not the server's.
        $timezone = in_array($organization->timezone, timezone_identifiers_list(), true) ? $organization->timezone : config('app.timezone');
        $money = fn ($value) => number_format((float) $value, 2);
        $lineDiscounts = $order->items->sum(fn ($item) => (float) $item->discount_amount);
        $orderDiscount = max(0, (float) $order->discount_amount - $lineDiscounts);
    @endphp
    <style>
        * {
            box-sizing: border-box;
        }

        html,
        body {
            margin: 0;
        }

        body {
            background: #f3f4f6;
            color: #000;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 12px;
            line-height: 1.35;
        }

        .toolbar {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 12px;
        }

        .btn {
            height: 34px;
            padding: 0 14px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            background: #fff;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
        }

        .btn-primary {
            border-color: #1e3a8a;
            background: #1e3a8a;
            color: #fff;
        }

        /* 72mm of print inside an 80mm roll */
        .receipt {
            width: 72mm;
            margin: 0 auto 24px;
            padding: 4mm 3mm;
            background: #fff;
        }

        .center {
            text-align: center;
        }

        .shop {
            font-size: 16px;
            font-weight: 700;
        }

        .muted {
            font-size: 11px;
        }

        hr {
            margin: 6px 0;
            border: 0;
            border-top: 1px dashed #000;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        td,
        th {
            padding: 1px 0;
            vertical-align: top;
            text-align: left;
        }

        .num {
            text-align: right;
            white-space: nowrap;
        }

        .item-name td {
            padding-top: 4px;
            font-weight: 700;
        }

        .total td {
            padding-top: 3px;
            font-size: 15px;
            font-weight: 700;
        }

        /* Print rules last so they win over the screen rules above. */
        @page {
            size: 80mm auto;
            margin: 0;
        }

        @media print {
            body {
                background: #fff;
            }

            .no-print {
                display: none !important;
            }

            .receipt {
                margin: 0;
            }
        }
    </style>
</head>
<body>
    <div class="toolbar no-print">
        <button id="receipt-print-btn" type="button" class="btn btn-primary">Print receipt</button>
        <button id="receipt-close-btn" type="button" class="btn">Close</button>
    </div>

    <div class="receipt">
        <div class="center">
            @if(($shopLogo = \App\Support\PrintBranding::organizationLogo($organization, 48, 160))->isNotEmpty())<div>{{ $shopLogo }}</div>@endif
            <div class="shop">{{ $organization->name }}</div>
            <div class="muted">
                @if($organization->address){{ $organization->address }}<br>@endif
                @if($organization->city){{ $organization->city }}<br>@endif
                @if($organization->phone){{ $organization->phone }}@endif
            </div>
        </div>

        <hr>

        <table>
            <tr><td>Receipt</td><td class="num">{{ $order->order_number }}</td></tr>
            <tr><td>Date</td><td class="num">{{ $order->created_at->timezone($timezone)->format('d M Y H:i') }}</td></tr>
            <tr><td>Cashier</td><td class="num">{{ $cashier }}</td></tr>
            @if($order->customer_id)
                <tr><td>Customer</td><td class="num">{{ $order->customer_name }}</td></tr>
            @endif
        </table>

        <hr>

        <table>
            @foreach($order->items as $item)
                <tr class="item-name"><td colspan="2">{{ $item->product_name }}</td></tr>
                <tr>
                    <td>{{ $item->quantity }} &times; {{ $money($item->unit_price) }}</td>
                    <td class="num">{{ $money($item->subtotal) }}</td>
                </tr>
                @if((float) $item->discount_amount > 0)
                    <tr><td>Discount</td><td class="num">-{{ $money($item->discount_amount) }}</td></tr>
                @endif
            @endforeach
        </table>

        <hr>

        <table>
            <tr><td>Subtotal</td><td class="num">{{ $money($order->subtotal) }}</td></tr>
            @if($orderDiscount > 0)
                <tr><td>Discount</td><td class="num">-{{ $money($orderDiscount) }}</td></tr>
            @endif
            @if((float) $order->tax > 0)
                <tr><td>Tax</td><td class="num">{{ $money($order->tax) }}</td></tr>
            @endif
            <tr class="total"><td>TOTAL {{ $cur }}</td><td class="num">{{ $money($order->total) }}</td></tr>
        </table>

        <hr>

        <table>
            @foreach($order->payments as $payment)
                <tr>
                    <td>{{ $payment->isRefund() ? 'Refund' : 'Paid' }} ({{ $payment->method->label() }})</td>
                    <td class="num">{{ $payment->isRefund() ? '-' : '' }}{{ $money($payment->amount) }}</td>
                </tr>
            @endforeach
            @if($tendered !== null && $change !== null)
                <tr><td>Cash received</td><td class="num">{{ $money($tendered) }}</td></tr>
                <tr><td>Change</td><td class="num">{{ $money($change) }}</td></tr>
            @endif
            @if((float) $balanceDue > 0)
                <tr><td><strong>Balance due</strong></td><td class="num"><strong>{{ $money($balanceDue) }}</strong></td></tr>
            @endif
        </table>

        <hr>

        <div class="center">Thank you!</div>
        @if(\App\Support\PrintBranding::enabled($organization))
            <div class="center" style="margin-top: 8px;"><img src="{{ asset('images/brand/logo-512.png') }}" width="22" height="22" alt=""></div>
        @endif
        @include('partials.print-branding', ['brandingOrg' => $organization])
    </div>

    <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
        document.getElementById('receipt-print-btn')?.addEventListener('click', function () {
            window.print();
        });
        document.getElementById('receipt-close-btn')?.addEventListener('click', function () {
            window.close();
        });
        // Opened by the counter with ?print=1: print straight away, then close.
        if (new URLSearchParams(window.location.search).get('print') === '1') {
            window.addEventListener('afterprint', function () {
                window.close();
            });
            window.addEventListener('load', function () {
                window.print();
            });
        }
    </script>
</body>
</html>
