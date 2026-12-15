// Built from Laravel's lang/*.php files by `php artisan translations:export`
// through the Vite plugin in vite/laravel-translations.ts (TDR-013).
declare module 'virtual:translations' {
    import type { Resource } from 'i18next';

    const resources: Resource;

    export default resources;
}
