<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Legal - {{ config('app.name') }}</title>
    <style>
        body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #f6f7f9; color: #1f2937; line-height: 1.6; }
        main { max-width: 40rem; margin: 3rem auto; padding: 2rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 0.5rem; }
        h1 { font-size: 1.25rem; margin: 0 0 1rem; }
        p { margin: 0 0 1rem; font-size: 0.9375rem; }
        a { color: #1d4ed8; }
        .back { font-size: 0.875rem; }
        @media (prefers-color-scheme: dark) {
            body { background: #0f1115; color: #e5e7eb; }
            main { background: #171a21; border-color: #2a2f3a; }
            a { color: #93c5fd; }
        }
    </style>
</head>
<body>
<main>
    <h1>Legal notice</h1>
    <p>{{ config('app.name') }} runs a modified version of Inventoros, copyright &copy; 2025-{{ date('Y') }} Inventoros.</p>
    <p>
        This software is free software, licensed under the
        <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener noreferrer">GNU Affero General Public License, version 3</a>.
        It is provided without any warranty, to the extent permitted by law.
    </p>
    <p>
        The complete source code of the version running here is available at
        <a href="{{ config('app.source_url') }}" target="_blank" rel="noopener noreferrer">{{ config('app.source_url') }}</a>.
    </p>
    <p class="back"><a href="{{ url('/') }}">&larr; Back</a></p>
</main>
</body>
</html>
