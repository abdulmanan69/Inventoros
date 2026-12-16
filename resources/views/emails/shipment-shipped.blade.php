@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Your order is on its way'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hello{{ $order->customer_name ? ' '.$order->customer_name : '' }},
    </p>

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        {{ $brandName }} has shipped items from order <strong style="color: #18181b; font-weight: 600;">#{{ $order->order_number }}</strong>.
    </p>

    @if($carrierLabel !== '' || $shipment->tracking_number)
        @include('emails.partials.rows-open')
            @if($carrierLabel !== '')
                @include('emails.partials.row', ['label' => 'Carrier', 'value' => $carrierLabel])
            @endif
            @if($shipment->tracking_number)
                @include('emails.partials.row', ['label' => 'Tracking number', 'value' => $shipment->tracking_number, 'strong' => true])
            @endif
        </table>
    @endif

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 24px 0 0 0;">
        <tr>
            <td style="padding: 0 0 6px 0; border-bottom: 1px solid #e4e4e7; color: #71717a; font-size: 13px; line-height: 20px;">In this shipment</td>
        </tr>
        @foreach($shipment->items as $item)
            <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #e4e4e7; color: #18181b; font-size: 14px; line-height: 20px;">{{ $item->quantity }} x {{ $item->orderItem?->product_name }}</td>
            </tr>
        @endforeach
    </table>

    @if($shipment->tracking_url)
        @include('emails.partials.button', ['url' => $shipment->tracking_url, 'label' => 'Track your package', 'showUrl' => true])
    @endif
@endsection
