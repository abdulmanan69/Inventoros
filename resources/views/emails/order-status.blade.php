@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Order status updated'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Order <strong style="color: #18181b; font-weight: 600;">#{{ $order->order_number ?? 'N/A' }}</strong> moved from
        {{ ucfirst($oldStatusValue ?? 'unknown') }} to
        <strong style="color: #18181b; font-weight: 600;">{{ ucfirst($statusValue ?? 'unknown') }}</strong>.
    </p>

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Previous status', 'value' => ucfirst($oldStatusValue ?? 'unknown')])
        @include('emails.partials.row', ['label' => 'New status', 'value' => ucfirst($statusValue ?? 'unknown'), 'strong' => true, 'color' => '#16306b'])
        @include('emails.partials.row', ['label' => 'Customer', 'value' => $order->customer_name ?? 'Unknown'])
        @include('emails.partials.row', ['label' => 'Order total', 'value' => trim(($order->currency ?? '').' '.number_format((float) ($order->total ?? 0), 2)), 'strong' => true])
    </table>

    @include('emails.partials.order-facts', ['order' => $order ?? null])

    {{-- HOOK: Additional actions --}}
    {!! apply_filters('email_additional_actions', '', 'order_status', $order) !!}

    @include('emails.partials.button', ['url' => $notification_url ?? '#', 'label' => 'View order'])
@endsection
