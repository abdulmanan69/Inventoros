{!! $brandName !!}

New referral program sign-up

Someone filled in the referral form on the website. Contact them on WhatsApp or by phone.

Name: {!! $signup->name !!}
Phone or WhatsApp: {!! $signup->phone !!}
Email: {!! $signup->email ?? '-' !!}
City and country: {!! $signup->city ?? '-' !!}
I am a: {!! $signup->roleLabel() ?? '-' !!}
Source: {!! $signup->source ?? 'website' !!}
Received: {!! $signup->created_at?->format('M d, Y h:i A') !!}
@if(filled($signup->business))

Business they want to refer:
{!! $signup->business !!}
@endif

WhatsApp: {!! $whatsappUrl !!}
@include('emails.text.partials.footer')
