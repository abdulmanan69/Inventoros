@extends('emails.layout')

@section('content')
    @php
        $approvalLabel = ucfirst($approvalStatusValue ?? 'pending');
        $isApproved = ($approvalStatusValue ?? 'pending') === 'approved';
        $statusColor = $isApproved ? '#15803d' : '#b91c1c';
        $reviewer = optional($order->approver)->name ?? 'System';
    @endphp

    @include('emails.partials.heading', ['text' => 'Order '.$approvalLabel])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Your order <strong style="color: #18181b; font-weight: 600;">#{{ $order->order_number ?? 'N/A' }}</strong> has been
        <strong style="color: {{ $statusColor }}; font-weight: 600;">{{ $approvalStatusValue ?? 'pending' }}</strong>
        by {{ $reviewer }}.
    </p>

    @if($order->approval_notes ?? '')
        @include('emails.partials.quote', ['text' => 'Notes: '.$order->approval_notes])
    @endif

    <!-- Order Details -->
    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Status', 'value' => $approvalLabel, 'strong' => true, 'color' => $statusColor])
        @include('emails.partials.row', ['label' => 'Order number', 'value' => '#'.($order->order_number ?? 'N/A')])
        @include('emails.partials.row', ['label' => 'Customer', 'value' => $order->customer_name ?? 'Unknown'])
        @include('emails.partials.row', ['label' => 'Total', 'value' => trim(($order->currency ?? '').' '.number_format((float) ($order->total ?? 0), 2)), 'strong' => true])
        @include('emails.partials.row', ['label' => $isApproved ? 'Approved by' : 'Reviewed by', 'value' => $reviewer])
    </table>

    @include('emails.partials.order-facts', ['order' => $order ?? null])

    {{-- HOOK: Additional actions --}}
    {!! apply_filters('email_additional_actions', '', 'order_approval', $order) !!}

    @include('emails.partials.button', ['url' => $notification_url ?? '#', 'label' => 'View order'])

    @if($isApproved)
        @include('emails.partials.note', ['text' => 'Your order has been approved and will be processed shortly.'])
    @endif
@endsection
