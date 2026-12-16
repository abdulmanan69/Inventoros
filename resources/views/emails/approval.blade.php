@extends('emails.layout')

@section('content')
    @php
        $kind = $kind ?? 'requested';
        $title = ucfirst($item['title'] ?? 'request');
        $heading = match ($kind) {
            'approved' => $title.' approved',
            'rejected' => $title.' rejected',
            default => 'Approval needed: '.($item['title'] ?? 'request'),
        };
        $accent = match ($kind) {
            'approved' => '#15803d',
            'rejected' => '#b91c1c',
            default => '#b45309',
        };
        $state = match ($kind) {
            'approved' => 'Approved',
            'rejected' => 'Rejected',
            default => 'Waiting for approval',
        };
    @endphp

    @include('emails.partials.heading', ['text' => $heading])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        @if($kind === 'requested')
            {{ $actor }} asked for approval of {{ $item['title'] ?? 'a request' }}.
        @else
            {{ $actor }} {{ $kind }} your {{ $item['title'] ?? 'request' }}.
        @endif
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 24px 0;">
        <tr>
            <td bgcolor="#fafafa" style="padding: 16px 20px; background-color: #fafafa; border: 1px solid #e4e4e7; border-radius: 6px;">
                <span style="display: block; color: {{ $accent }}; font-size: 13px; line-height: 20px; font-weight: 600;">{{ $state }}</span>
                <strong style="display: block; margin-top: 4px; color: #18181b; font-size: 15px; line-height: 22px; font-weight: 600;">{{ $item['reference'] ?? '' }}</strong>
                <span style="display: block; color: #3f3f46; font-size: 14px; line-height: 22px;">{{ $item['summary'] ?? '' }}</span>
                @if(! empty($notes))
                    <p style="margin: 12px 0 0 0; color: #3f3f46; font-size: 14px; line-height: 22px;">
                        <strong style="font-weight: 600;">Notes:</strong> {{ $notes }}
                    </p>
                @endif
            </td>
        </tr>
    </table>

    @include('emails.partials.button', ['url' => $notification_url ?? '#', 'label' => $kind === 'requested' ? 'Review request' : 'View details'])
@endsection
