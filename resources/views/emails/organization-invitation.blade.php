@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => __('You are invited to join :organization.', ['organization' => $brandName])])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        {{ __('This link can be used once and expires on :date.', ['date' => $expiry]) }}
    </p>

    @include('emails.partials.button', ['url' => $acceptUrl, 'label' => __('Accept invitation'), 'showUrl' => true])
@endsection
