{{-- What is on the order and what is still owed, so the email can be acted on without opening the app. --}}
@php
    $factsCurrency = (string) ($order->currency ?? '');
    $factsMoney = static fn ($amount): string => trim($factsCurrency.' '.number_format((float) $amount, 2));
    $factsItems = $order?->items ?? collect();
    $factsTracked = $order && method_exists($order, 'isPaymentTracked') && $order->isPaymentTracked();
@endphp
@if ($order)
    @if ($factsItems->isNotEmpty())
        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 10px 0 20px 0; border-top: 1px solid #e5e7eb;">
            <tr>
                <td style="padding: 12px 0 6px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Items</td>
                <td style="padding: 12px 0 6px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-align: right;">Qty</td>
                <td style="padding: 12px 0 6px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-align: right;">Amount</td>
            </tr>
            @foreach ($factsItems->take(25) as $factsItem)
                <tr>
                    <td style="padding: 6px 0; color: #111827; font-size: 14px;">{{ $factsItem->product_name }}@if ($factsItem->sku) <span style="color: #6b7280;">({{ $factsItem->sku }})</span>@endif</td>
                    <td style="padding: 6px 0; color: #111827; font-size: 14px; text-align: right;">{{ (int) $factsItem->quantity }}</td>
                    <td style="padding: 6px 0; color: #111827; font-size: 14px; text-align: right;">{{ $factsMoney($factsItem->subtotal ?? ((float) $factsItem->unit_price * (int) $factsItem->quantity)) }}</td>
                </tr>
            @endforeach
            @if ($factsItems->count() > 25)
                <tr><td colspan="3" style="padding: 6px 0; color: #6b7280; font-size: 13px;">and {{ $factsItems->count() - 25 }} more line(s)</td></tr>
            @endif
        </table>
    @endif
    <table width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 20px 0;">
        @if ($order->customer_address)
            <tr>
                <td width="40%" style="padding: 6px 0; color: #6b7280; font-size: 14px;">Deliver to:</td>
                <td width="60%" style="padding: 6px 0; color: #111827; font-size: 14px; text-align: right;">{{ $order->customer_address }}</td>
            </tr>
        @endif
        @if ($factsTracked)
            <tr>
                <td width="40%" style="padding: 6px 0; color: #6b7280; font-size: 14px;">Paid so far:</td>
                <td width="60%" style="padding: 6px 0; color: #111827; font-size: 14px; text-align: right;">{{ $factsMoney($order->amount_paid ?? 0) }}</td>
            </tr>
            <tr>
                <td width="40%" style="padding: 6px 0; color: #6b7280; font-size: 14px;">Still to collect:</td>
                <td width="60%" style="padding: 6px 0; font-size: 14px; text-align: right;"><strong style="color: #111827;">{{ $factsMoney($order->balanceDue()) }}</strong></td>
            </tr>
        @endif
    </table>
@endif
