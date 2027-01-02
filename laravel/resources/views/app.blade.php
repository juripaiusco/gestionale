@php
    $isAuthPage = request()->routeIs('login', 'register', 'password.*');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"@if($isAuthPage) data-ui-wake="manual"@else data-ui-motion="off"@endif>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        @if($isAuthPage)
            <meta name="theme-color" content="#1f252b" id="ui-theme-color-accesso">
        @endif
        <meta name="theme-color" content="#dfe7ed" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#161c22" media="(prefers-color-scheme: dark)">
        {{-- Tema dal sistema e pagine ferme: via le scelte salvate quando erano nel menu, Montagna le rileggerebbe --}}
        <script>try { localStorage.removeItem('ui-theme'); localStorage.removeItem('ui-motion'); } catch {}</script>

        @fonts
        @routes
        @vite(['resources/css/app.css', 'resources/js/app.js'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @if($isAuthPage)
            <div class="ui-splash" id="ui-app-splash" role="status" aria-label="Preparazione area riservata">
                <span class="ui-drop-loader" aria-hidden="true"></span>
            </div>
        @endif
        @inertia
    </body>
</html>
