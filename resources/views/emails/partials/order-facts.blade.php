{{-- What is on the order and what is still owed, so the email can be acted on without opening the app. --}}
@php
    $factsCurrency = (string) ($order->currency ?? '');
    $factsMoney = static fn ($amount): string => trim($factsCurrency.' '.number_format((float) $amount, 2));
    $factsItems = $order?->items ?? collect();
    $factsTracked = $order && method_exists($order, 'isPaymentTracked') && $order->isPaymentTracked();
    $factsEnd = app()->getLocale() === 'ar' ? 'left' : 'right';
    $factsHead = 'padding: 0 0 6px 0; border-bottom: 1px solid #e4e4e7; color: #71717a; font-size: 13px; line-height: 20px; font-weight: 400;';
    $factsCell = 'padding: 8px 0; border-bottom: 1px solid #e4e4e7; color: #18181b; font-size: 14px; line-height: 20px;';
    $factsNum = 'text-align: '.$factsEnd.'; font-variant-numeric: tabular-nums; white-space: nowrap;';
@endphp
@if ($order)
    @if ($factsItems->isNotEmpty())
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 0 24px 0;">
            <tr>
                <td style="{{ $factsHead }}">Items</td>
                <td width="56" style="{{ $factsHead }} {{ $factsNum }}">Qty</td>
                <td width="130" style="{{ $factsHead }} {{ $factsNum }}">Amount</td>
            </tr>
            @foreach ($factsItems->take(25) as $factsItem)
                <tr>
                    <td valign="top" style="{{ $factsCell }}">{{ $factsItem->product_name }}@if ($factsItem->sku) <span style="color: #71717a;">({{ $factsItem->sku }})</span>@endif</td>
                    <td valign="top" style="{{ $factsCell }} {{ $factsNum }}">{{ (int) $factsItem->quantity }}</td>
                    <td valign="top" style="{{ $factsCell }} {{ $factsNum }}">{{ $factsMoney($factsItem->subtotal ?? ((float) $factsItem->unit_price * (int) $factsItem->quantity)) }}</td>
                </tr>
            @endforeach
            @if ($factsItems->count() > 25)
                <tr><td colspan="3" style="padding: 8px 0; color: #71717a; font-size: 13px; line-height: 20px;">and {{ $factsItems->count() - 25 }} more line(s)</td></tr>
            @endif
        </table>
    @endif
    @if ($order->customer_address || $factsTracked)
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 0 24px 0; border-top: 1px solid #e4e4e7;">
            @if ($order->customer_address)
                @include('emails.partials.row', ['label' => 'Deliver to', 'value' => $order->customer_address])
            @endif
            @if ($factsTracked)
                @include('emails.partials.row', ['label' => 'Paid so far', 'value' => $factsMoney($order->amount_paid ?? 0)])
                @include('emails.partials.row', ['label' => 'Still to collect', 'value' => $factsMoney($order->balanceDue()), 'strong' => true])
            @endif
        </table>
    @endif
@endif
