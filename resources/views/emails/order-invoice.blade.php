@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Invoice '.$order->invoice_number])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hello{{ $order->customer_name ? ' '.$order->customer_name : '' }},
    </p>

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Thank you for your order. Your invoice from {{ $brandName }} for order <strong style="color: #18181b; font-weight: 600;">#{{ $order->order_number }}</strong> is attached as a PDF.
    </p>

    @if($customMessage)
        @include('emails.partials.quote', ['text' => $customMessage])
    @endif

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Invoice number', 'value' => $order->invoice_number])
        @include('emails.partials.row', ['label' => 'Order number', 'value' => '#'.$order->order_number])
        @include('emails.partials.row', ['label' => 'Invoice date', 'value' => ($order->invoice_issued_at ?? now())->format('M j, Y')])
        @if((float) $order->tax > 0)
            @include('emails.partials.row', ['label' => 'Tax', 'value' => trim($order->currency.' '.number_format((float) $order->tax, 2))])
        @endif
        @include('emails.partials.row', ['label' => 'Total', 'value' => trim($order->currency.' '.number_format((float) $order->total, 2)), 'strong' => true])
    </table>
@endsection
