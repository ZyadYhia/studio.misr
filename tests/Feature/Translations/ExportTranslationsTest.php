<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

/*
 * The build step that turns lang/*.php into i18next resources (TDR-013, T-005).
 */

/**
 * @return array<string, mixed>
 */
function exportTranslations(string $path): array
{
    expect(Artisan::call('translations:export', ['--path' => $path]))->toBe(0);

    /** @var array<string, mixed> $resources */
    $resources = json_decode(Artisan::output(), true, flags: JSON_THROW_ON_ERROR);

    return $resources;
}

/**
 * @param  array<string, string>  $files  locale/file.php => PHP source
 */
function langFolder(array $files): string
{
    $path = 'storage/framework/testing/lang-'.uniqid();

    foreach ($files as $file => $source) {
        File::ensureDirectoryExists(dirname(base_path("{$path}/{$file}")));
        File::put(base_path("{$path}/{$file}"), $source);
    }

    return $path;
}

afterEach(function () {
    File::deleteDirectory(base_path('storage/framework/testing'), preserve: true);
});

it('converts placeholders and plurals, keeping Laravel keys', function () {
    $resources = exportTranslations('tests/Fixtures/lang');

    expect($resources['ar'])->toBe(['translation' => ['greetings' => [
        'welcome' => 'أهلاً {{name}}',
        'photos_zero' => 'لا توجد صور',
        'photos_one' => 'صورة واحدة',
        'photos_two' => 'صورتان',
        'photos_few' => '{{count}} صور',
        'photos_many' => '{{count}} صورة',
        'photos_other' => '{{count}} صورة',
        'nested' => ['title' => 'عنوان'],
    ]]])->and($resources['en'])->toBe(['translation' => ['greetings' => [
        'welcome' => 'Welcome {{name}}',
        'photos_one' => '{{count}} photo',
        'photos_other' => '{{count}} photos',
        'nested' => ['title' => 'Title'],
    ]]]);
});

it('exports the app language files for both locales', function () {
    $resources = exportTranslations('lang');

    expect($resources)->toHaveKeys(['ar.translation.preferences.theme.light', 'en.translation.preferences.theme.light'])
        ->and(data_get($resources, 'ar.translation.preferences.theme.dark'))->toBe('داكن')
        ->and(data_get($resources, 'en.translation.preferences.theme.dark'))->toBe('Dark');
});

it('uses the first form for plural forms that are missing, as Laravel does', function () {
    $path = langFolder([
        'ar/items.php' => "<?php return ['count' => 'عنصر|عناصر'];",
        'en/items.php' => "<?php return ['count' => 'item'];",
    ]);

    expect(exportTranslations($path)['ar'])->toBe(['translation' => ['items' => [
        'count_zero' => 'عنصر',
        'count_one' => 'عناصر',
        'count_two' => 'عنصر',
        'count_few' => 'عنصر',
        'count_many' => 'عنصر',
        'count_other' => 'عنصر',
    ]]]);
});

it('stops the build on forms i18next cannot show', function (string $line, string $message) {
    $path = langFolder([
        'ar/items.php' => '<?php return [\'count\' => '.var_export($line, true).'];',
        'en/items.php' => '<?php return [];',
    ]);

    expect(Artisan::call('translations:export', ['--path' => $path]))->toBe(1)
        ->and(Artisan::output())->toContain('ar/items.php')->toContain('items.count')->toContain($message);
})->with([
    'ranged plural' => ['{0} لا شيء|[1,19] قليل|[20,*] كثير', 'ranged plural'],
    'upper-case placeholder' => ['أهلاً :NAME', ':NAME'],
    'capitalised placeholder' => ['أهلاً :Name', ':Name'],
    'too many plural forms' => ['1|2|3|4|5|6|7', '7 plural forms'],
]);

it('refuses a line that is not text', function () {
    $path = langFolder([
        'ar/items.php' => "<?php return ['count' => 5];",
        'en/items.php' => '<?php return [];',
    ]);

    expect(Artisan::call('translations:export', ['--path' => $path]))->toBe(1)
        ->and(Artisan::output())->toContain('"items.count" must be a string');
});
