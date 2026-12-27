@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'New referral program sign-up'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Someone filled in the referral form on the website. Contact them on WhatsApp or by phone.
    </p>

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Name', 'value' => $signup->name, 'strong' => true])
        @include('emails.partials.row', ['label' => 'Phone or WhatsApp', 'value' => $signup->phone])
        @include('emails.partials.row', ['label' => 'Email', 'value' => $signup->email ?? '-'])
        @include('emails.partials.row', ['label' => 'City and country', 'value' => $signup->city ?? '-'])
        @include('emails.partials.row', ['label' => 'I am a', 'value' => $signup->roleLabel() ?? '-'])
        @include('emails.partials.row', ['label' => 'Source', 'value' => $signup->source ?? 'website'])
        @include('emails.partials.row', ['label' => 'Received', 'value' => $signup->created_at?->format('M d, Y h:i A')])
    </table>

    @if(filled($signup->business))
        @include('emails.partials.quote', ['text' => $signup->business])
    @endif

    @include('emails.partials.button', ['url' => $whatsappUrl, 'label' => 'Open WhatsApp chat'])
@endsection
