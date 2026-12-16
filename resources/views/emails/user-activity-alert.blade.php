@extends('emails.layout')

@section('content')
    @php
        $alertType = $type ?? null;
        $isWarning = $alertType === \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_REPEATED_FAILED_LOGINS;
        $heading = match ($alertType) {
            \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_USER_CREATED => 'A new user was added',
            \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_PROMOTED_TO_ADMIN => 'A user was promoted to admin',
            \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_REPEATED_FAILED_LOGINS => 'Repeated failed sign-ins',
            \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_USERS_IMPORTED => 'Users were imported',
            default => 'Account activity',
        };
    @endphp

    @include('emails.partials.heading', ['text' => $heading])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hi {{ $recipient_name ?? 'there' }},
        @if($alertType === \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_USER_CREATED)
            {{ $actor_name ?? 'An administrator' }} added a new user to your organization.
        @elseif($alertType === \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_PROMOTED_TO_ADMIN)
            {{ $actor_name ?? 'An administrator' }} gave a user full admin access to your organization.
        @elseif($alertType === \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_USERS_IMPORTED)
            {{ $actor_name ?? 'An administrator' }} imported {{ $imported_count ?? 0 }} {{ ($imported_count ?? 0) === 1 ? 'user' : 'users' }} into your organization from a file.
            @if(($admin_count ?? 0) > 0)
                {{ $admin_count }} of them {{ $admin_count === 1 ? 'has' : 'have' }} full admin access.
            @endif
        @elseif($isWarning)
            there were {{ $failed_count ?? 0 }} failed sign-in attempts for one account in the last {{ $window_minutes ?? 15 }} minutes.
            If this was not the account owner, review the account and consider resetting its password.
        @endif
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 24px 0;">
        <tr>
            <td bgcolor="#fafafa" style="padding: 16px 20px; background-color: #fafafa; border: 1px solid #e4e4e7; border-radius: 6px;">
                @if($isWarning)
                    <span style="display: block; margin-bottom: 4px; color: #b45309; font-size: 13px; line-height: 20px; font-weight: 600;">Needs a look</span>
                @endif
                @if($alertType === \App\Domains\Organizations\Services\UserActivityAlertService::TYPE_USERS_IMPORTED)
                    @foreach(($imported_users ?? []) as $imported)
                        <span style="display: block; color: #18181b; font-size: 14px; line-height: 22px;">
                            <strong style="font-weight: 600;">{{ $imported['name'] }}</strong> &lt;{{ $imported['email'] }}&gt;
                            <span style="color: #71717a; font-size: 13px;">({{ ucfirst($imported['role']) }})</span>
                        </span>
                    @endforeach
                    @if(($unlisted_count ?? 0) > 0)
                        <span style="display: block; margin-top: 4px; color: #71717a; font-size: 13px; line-height: 20px;">and {{ $unlisted_count }} more</span>
                    @endif
                @else
                    <strong style="display: block; color: #18181b; font-size: 15px; line-height: 22px; font-weight: 600;">{{ $subject_name ?? 'Unknown user' }}</strong>
                    <span style="display: block; color: #3f3f46; font-size: 14px; line-height: 22px;">{{ $subject_email ?? '' }}</span>
                    @if(!empty($subject_role))
                        <span style="display: block; margin-top: 4px; color: #71717a; font-size: 13px; line-height: 20px;">Role: {{ ucfirst($subject_role) }}</span>
                    @endif
                @endif
                @if(!empty($ip_address))
                    <span style="display: block; margin-top: 4px; color: #71717a; font-size: 13px; line-height: 20px;">IP address: {{ $ip_address }}</span>
                @endif
            </td>
        </tr>
    </table>

    @if(!empty($url))
        @include('emails.partials.button', ['url' => $url, 'label' => 'Review security activity'])
    @endif

    @include('emails.partials.note', ['text' => 'You receive these alerts because user activity alerts are turned on in your notification preferences.'])
@endsection
