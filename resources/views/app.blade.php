@php
    // The user's language sets lang + dir; their light/dark choice sets .dark
    // (TDR-004, TDR-013, design-system.md DS-6, DS-7). Guests: Arabic, follow the device.
    $locale = \App\Enums\Locale::tryFrom($page['props']['locale'] ?? '') ?? \App\Enums\Locale::Arabic;
    $theme = $page['props']['theme'] ?? null;
@endphp
<!DOCTYPE html>
<html lang="{{ $locale->value }}" dir="{{ $locale->direction() }}" data-theme="{{ $theme }}" @class(['dark' => $theme === 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- No saved choice: follow the device's light/dark setting before the page paints (DS-7). --}}
        <script>
            (function() {
                if (document.documentElement.dataset.theme === '' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    document.documentElement.classList.add('dark');
                }
            })();
        </script>

        {{-- The page background before the CSS loads: --background in light (white) and dark (slate-950), design-system.md §5. --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(12.9% 0.042 264.695);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.png" type="image/png" sizes="32x32">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
