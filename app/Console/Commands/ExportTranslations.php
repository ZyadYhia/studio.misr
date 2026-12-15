<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use RuntimeException;

/**
 * Turns Laravel's PHP language files into i18next resources, printed as JSON
 * for the frontend build (TDR-013). The Vite plugin in `vite/laravel-translations.ts`
 * runs it and bundles the result; nobody edits frontend translation files.
 *
 * - Keys mirror Laravel: `lang/ar/entries.php` → `t('entries.saved')`.
 * - `:name` becomes `{{name}}`.
 * - A string with `|` is a plural: its forms map by position to the locale's
 *   CLDR categories, in Laravel's own order (`MessageSelector`). A missing form
 *   falls back to the first one, as in Laravel.
 * - Ranged plurals (`{0} …|[1,19] …`) and `:NAME` / `:Name` have no i18next
 *   equivalent, so they stop the build with the file and key.
 */
#[Signature('translations:export {--path= : The language folder, relative to the project (default: lang)}')]
#[Description('Print the PHP language files as i18next resources (JSON) for the frontend build')]
class ExportTranslations extends Command
{
    /**
     * Laravel's plural forms, in its order, as CLDR categories (i18next suffixes).
     *
     * @var array<string, list<string>>
     */
    private const array PLURAL_CATEGORIES = [
        'ar' => ['zero', 'one', 'two', 'few', 'many', 'other'],
        'en' => ['one', 'other'],
    ];

    public function handle(): int
    {
        $option = $this->option('path');
        $path = base_path(is_string($option) && $option !== '' ? $option : 'lang');

        try {
            $resources = [];

            foreach ($this->locales() as $locale) {
                $resources[$locale] = ['translation' => $this->locale($path, $locale)];
            }

            $this->output->write(json_encode($resources, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_FORCE_OBJECT));
        } catch (RuntimeException $exception) {
            $this->components->error($exception->getMessage());

            return self::FAILURE;
        }

        return self::SUCCESS;
    }

    /**
     * @return list<string>
     */
    private function locales(): array
    {
        /** @var list<string> $locales */
        $locales = config('app.supported_locales');

        return $locales;
    }

    /**
     * @return array<string, mixed>
     */
    private function locale(string $path, string $locale): array
    {
        $files = glob("{$path}/{$locale}/*.php") ?: [];
        sort($files);

        $translations = [];

        foreach ($files as $file) {
            $group = basename($file, '.php');
            $lines = require $file;

            if (! is_array($lines)) {
                throw new RuntimeException("lang/{$locale}/{$group}.php must return an array.");
            }

            $translations[$group] = $this->group($lines, $locale, "{$locale}/{$group}.php", $group);
        }

        return $translations;
    }

    /**
     * @param  array<mixed>  $lines
     * @return array<string, mixed>
     */
    private function group(array $lines, string $locale, string $file, string $prefix): array
    {
        $converted = [];

        foreach ($lines as $key => $line) {
            $key = (string) $key;
            $fullKey = "{$prefix}.{$key}";

            if (is_array($line)) {
                $converted[$key] = $this->group($line, $locale, $file, $fullKey);

                continue;
            }

            if (! is_string($line)) {
                throw new RuntimeException("lang/{$file}: \"{$fullKey}\" must be a string.");
            }

            if (str_contains($line, '|')) {
                foreach ($this->plural($line, $locale, $file, $fullKey) as $category => $form) {
                    $converted["{$key}_{$category}"] = $form;
                }

                continue;
            }

            $converted[$key] = $this->placeholders($line, $file, $fullKey);
        }

        return $converted;
    }

    /**
     * @return array<string, string>
     */
    private function plural(string $line, string $locale, string $file, string $key): array
    {
        $categories = self::PLURAL_CATEGORIES[$locale]
            ?? throw new RuntimeException("No plural forms are defined for the \"{$locale}\" locale.");

        $segments = explode('|', $line);

        foreach ($segments as $segment) {
            if (preg_match('/^\s*[{\[]/', $segment) === 1) {
                throw new RuntimeException("lang/{$file}: \"{$key}\" uses a ranged plural ({0}, [1,19], …), which the frontend can't show. Use plain forms separated by |.");
            }
        }

        if (count($segments) > count($categories)) {
            throw new RuntimeException("lang/{$file}: \"{$key}\" has ".count($segments).' plural forms; "'.$locale.'" has '.count($categories).' ('.implode(', ', $categories).').');
        }

        $forms = [];

        foreach ($categories as $index => $category) {
            $forms[$category] = $this->placeholders($segments[$index] ?? $segments[0], $file, $key);
        }

        return $forms;
    }

    private function placeholders(string $line, string $file, string $key): string
    {
        if (preg_match('/:[A-Z][A-Za-z0-9_]*/', $line, $match) === 1) {
            throw new RuntimeException("lang/{$file}: \"{$key}\" uses \"{$match[0]}\"; upper-case placeholders aren't supported. Use the lower-case form.");
        }

        return (string) preg_replace('/:([a-z_][a-z0-9_]*)/', '{{$1}}', $line);
    }
}
