@extends('emails.layout')

@section('content')
    @php
        $poMoney = static fn ($amount): string => trim($purchaseOrder->currency.' '.number_format((float) $amount, 2));
    @endphp

    @include('emails.partials.heading', ['text' => 'Purchase Order '.$purchaseOrder->po_number])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hello{{ $purchaseOrder->supplier?->contact_name ? ' '.$purchaseOrder->supplier->contact_name : '' }},
    </p>

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        {{ $brandName }} has sent you purchase order <strong style="color: #18181b; font-weight: 600;">{{ $purchaseOrder->po_number }}</strong>.
        The full order is attached as a PDF.
    </p>

    @if($customMessage)
        @include('emails.partials.quote', ['text' => $customMessage])
    @endif

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'PO number', 'value' => $purchaseOrder->po_number])
        @include('emails.partials.row', ['label' => 'Order date', 'value' => $purchaseOrder->order_date?->format('M j, Y') ?? '-'])
        @if($purchaseOrder->expected_date)
            @include('emails.partials.row', ['label' => 'Expected delivery', 'value' => $purchaseOrder->expected_date->format('M j, Y')])
        @endif
        @include('emails.partials.row', ['label' => 'Items', 'value' => $purchaseOrder->items->count()])
        @if((float) $purchaseOrder->tax > 0)
            @include('emails.partials.row', ['label' => 'Subtotal (before tax)', 'value' => $poMoney($purchaseOrder->subtotal)])
            @if($purchaseOrder->hasLineTaxRates())
                @foreach($purchaseOrder->taxBreakdown() as $entry)
                    @include('emails.partials.row', [
                        'label' => $entry['rate'] !== null
                            ? 'Tax '.rtrim(rtrim((string) $entry['rate'], '0'), '.').'% on '.number_format((float) $entry['taxable'], 2)
                            : 'Other tax',
                        'value' => $poMoney($entry['tax']),
                    ])
                @endforeach
            @else
                @include('emails.partials.row', ['label' => 'Tax', 'value' => $poMoney($purchaseOrder->tax)])
            @endif
        @endif
        @include('emails.partials.row', ['label' => 'Total', 'value' => $poMoney($purchaseOrder->total), 'strong' => true])
    </table>

    @include('emails.partials.note', ['text' => 'Please confirm receipt of this order and let us know of any changes to pricing or delivery.'])
@endsection
