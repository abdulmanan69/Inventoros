@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Reset your password'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Hello {{ $contact->name }},
    </p>

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        We received a request to reset the password for your {{ $brandName }} customer portal account.
    </p>

    @include('emails.partials.button', ['url' => $resetUrl, 'label' => 'Reset password', 'showUrl' => true])

    @include('emails.partials.note', ['text' => "This link expires in {$expiresInMinutes} minutes. If you didn't ask to reset your password, you can ignore this email."])
@endsection
