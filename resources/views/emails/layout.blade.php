@php
    $brand = $brandName ?? config('app.name', 'Inventoros');
    $start = app()->getLocale() === 'ar' ? 'right' : 'left';
    $end = $start === 'left' ? 'right' : 'left';
    $font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
@endphp
<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    {{-- One fixed light palette: mail apps that restyle for dark mode make a mess of documents. --}}
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light only">
    <title>{{ $title ?? $brand }}</title>
    <style>
        @media only screen and (max-width: 620px) {
            .email-pad { padding-left: 20px !important; padding-right: 20px !important; }
            .email-outer { padding: 0 !important; }
            .email-card { border-left: 0 !important; border-right: 0 !important; border-radius: 0 !important; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; font-family: {!! $font !!}; background-color: #f4f4f5; color: #18181b; -webkit-text-size-adjust: 100%;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#f4f4f5" style="background-color: #f4f4f5;">
        <tr>
            <td align="center" class="email-outer" style="padding: 32px 12px;">
                <!-- Email Container -->
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" class="email-card" bgcolor="#ffffff" style="max-width: 600px; width: 100%; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 8px;">
                    <!-- Header: the sign-in screen's navy with its faint shelving grid; mail apps that draw no patterns show the plain navy -->
                    <tr>
                        <td class="email-pad" bgcolor="#16306b" style="padding: 28px 32px; background-color: #16306b; background-image: linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px); background-size: 44px 44px; border-radius: 7px 7px 0 0; font-family: {!! $font !!};">
                            <table cellpadding="0" cellspacing="0" role="presentation" align="{{ $start }}">
                                <tr>
                                    {{-- Attached to the message itself: mail apps do not show images embedded as data. --}}
                                    @if(! empty($brandLogo) && isset($message))
                                        @php($logoFit = min(140 / $brandLogo['width'], 36 / $brandLogo['height']))
                                        <td valign="middle" bgcolor="#ffffff" style="background-color: #ffffff; border-radius: 8px; padding: 4px; font-size: 0; line-height: 0;">
                                            <img src="{{ $message->embedData(base64_decode($brandLogo['data']), 'logo.png', 'image/png') }}" width="{{ max(1, (int) round($brandLogo['width'] * $logoFit)) }}" height="{{ max(1, (int) round($brandLogo['height'] * $logoFit)) }}" alt="" style="display: block; border: 0;">
                                        </td>
                                        <td width="14" style="font-size: 0; line-height: 0;">&nbsp;</td>
                                    @endif
                                    <td valign="middle" style="font-family: {!! $font !!}; color: #ffffff; font-size: 18px; line-height: 24px; font-weight: 600;">
                                        {{ $brand }}
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                        <td role="presentation" class="email-pad" style="padding: 32px; font-family: {!! $font !!}; text-align: {{ $start }};">
                            {{-- HOOK: Before content --}}
                            {!! apply_filters('email_before_content', '', $emailType ?? '', $data ?? []) !!}

                            @yield('content')

                            {{-- HOOK: After content --}}
                            {!! apply_filters('email_after_content', '', $emailType ?? '', $data ?? []) !!}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td role="presentation" class="email-pad" style="padding: 20px 32px; border-top: 1px solid #e4e4e7; font-family: {!! $font !!}; text-align: {{ $start }};">
                            @if(! empty($transactional))
                                {{-- Documents sent to suppliers and customers: they have no account or preferences here. --}}
                                <p style="margin: 0; color: #71717a; font-size: 13px; line-height: 20px;">
                                    {{ __('This email was sent by :organization.', ['organization' => $brand]) }}
                                    @if(! empty($brandEmail))
                                        @php($contactLink = '<a href="mailto:'.e($brandEmail).'" style="color: #16306b; text-decoration: underline;">'.e($brandEmail).'</a>')
                                        {!! __('Questions? Reply to this email or contact :email.', ['email' => $contactLink]) !!}
                                    @endif
                                </p>
                            @else
                                <p style="margin: 0; color: #71717a; font-size: 13px; line-height: 20px;">
                                    You're receiving this because you have email notifications enabled.
                                    @if(Route::has('settings.index'))
                                        <a href="{{ route('settings.index') }}" style="color: #16306b; text-decoration: underline;">Manage Email Preferences</a>
                                    @endif
                                </p>
                            @endif
                        </td>
                    </tr>
                </table>

                <!-- Footer Text -->
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 600px; width: 100%;">
                    <tr>
                        <td class="email-pad" style="padding: 16px 32px 0; text-align: {{ $start }}; color: #a1a1aa; font-family: {!! $font !!}; font-size: 12px; line-height: 18px;">
                            © {{ date('Y') }} {{ $brand }}. {{ __('All rights reserved.') }}
                            @if(! empty($brandingLine))<br>{{ $brandingLine }}@endif
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
