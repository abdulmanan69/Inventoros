<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
    <head>
        <meta charset="utf-8">
        <meta name="robots" content="noindex, nofollow, nosnippet">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="application-name" content="{{ config('app.name', 'Inventoros') }}">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title data-inertia>{{ config('app.name', 'Inventoros') }}</title>

        @php
            $iconUrl = static function (string $path): string {
                $file = public_path($path);
                $version = is_file($file) ? substr(hash_file('sha256', $file), 0, 12) : null;
                return asset($path).($version ? '?v='.$version : '');
            };
        @endphp
        <!-- Favicon & app icons -->
        <link rel="icon" href="{{ $iconUrl('favicon.ico') }}" sizes="any">
        <link rel="icon" type="image/png" sizes="32x32" href="{{ $iconUrl('images/brand/favicon-32.png') }}">
        <link rel="icon" type="image/png" sizes="16x16" href="{{ $iconUrl('images/brand/favicon-16.png') }}">
        <link rel="apple-touch-icon" href="{{ $iconUrl('apple-touch-icon.png') }}">
        <meta name="theme-color" content="#1e4496">
        <!-- Installable on a phone's home screen -->
        <link rel="manifest" href="{{ $iconUrl('manifest.webmanifest') }}">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-title" content="{{ config('app.name', 'Inventoros') }}">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">

        <!-- Link previews (WhatsApp, Slack, LinkedIn, X). Fixed text only:
             nothing from the page itself, which sits behind the sign-in. -->
        @php
            $shareName = config('app.name', 'Inventoros');
            $shareText = __('Stock, orders, purchasing and accounts in one place.');
        @endphp
        <meta name="description" content="{{ $shareText }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $shareName }}">
        <meta property="og:title" content="{{ $shareName }}">
        <meta property="og:description" content="{{ $shareText }}">
        <meta property="og:url" content="{{ url('/') }}">
        <meta property="og:image" content="{{ $iconUrl('images/brand/og-image.png') }}">
        <meta property="og:image:type" content="image/png">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="{{ $shareName }}">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $shareName }}">
        <meta name="twitter:description" content="{{ $shareText }}">
        <meta name="twitter:image" content="{{ $iconUrl('images/brand/og-image.png') }}">

        <!-- Scripts -->
        @routes(nonce: \Illuminate\Support\Facades\Vite::cspNonce())
        {{-- Plugin pages (Plugin::slug/Page) are not in the app's Vite manifest. --}}
        @vite(str_starts_with($page['component'], 'Plugin::') ? ['resources/js/app.js'] : ['resources/js/app.js', "resources/js/Pages/{$page['component']}.vue"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
