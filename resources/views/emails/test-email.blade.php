@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Test email successful'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Your email settings work. Notifications, invoices and invitations can now be sent from this organization.
    </p>

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Organization', 'value' => $organization ?? 'Your Organization'])
        @include('emails.partials.row', ['label' => 'Tested by', 'value' => $tested_by ?? 'Unknown'])
        @include('emails.partials.row', ['label' => 'Test time', 'value' => now()->format('M d, Y h:i A')])
    </table>
@endsection
