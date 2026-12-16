@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => "You're invited to our customer portal"])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hello {{ $contact->name }},
    </p>

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        {{ $brandName }} has given you access to its customer portal. There you can follow your orders, download invoices and request returns.
    </p>

    @include('emails.partials.button', ['url' => $acceptUrl, 'label' => 'Set your password', 'showUrl' => true])

    @include('emails.partials.note', ['text' => "This link expires in {$expiresInDays} days and can be used once. If you weren't expecting this invitation, you can ignore this email."])
@endsection
