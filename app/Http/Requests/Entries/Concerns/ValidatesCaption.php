<?php

namespace App\Http\Requests\Entries\Concerns;

use Closure;

/**
 * The caption and photo number rules of PRD 01 and PRD 02, for every screen
 * where they are typed: the customer form (T-010) and editing an entry
 * (T-014). The page mirrors them for instant messages.
 *
 * - Name: Arabic letters (ء–غ, ف–ي, ڤ چ پ گ) and spaces only (D1-11).
 * - Extra info: those Arabic letters, English letters, spaces, English
 *   digits and / \ - : . ، , ( ) _ (D1-15).
 * - Mobile: an Egyptian mobile, 11 digits starting 010, 011, 012 or 015 (D1-13).
 * - Arabic digits are refused with their own message, never converted
 *   (D1-10, D1-14).
 * - Photo number: a prefix from the settings and a number part of English
 *   digits only, kept as typed (PRD 02 D2-16, D2-23, D2-49).
 */
trait ValidatesCaption
{
    private const string ARABIC_LETTERS = '\x{0621}-\x{063A}\x{0641}-\x{064A}\x{06A4}\x{0686}\x{067E}\x{06AF}';

    private const string ARABIC_DIGITS = '/[\x{0660}-\x{0669}\x{06F0}-\x{06F9}]/u';

    protected function nameRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value) || preg_match('/^['.self::ARABIC_LETTERS.' ]+$/u', $value) !== 1) {
                $fail(__('entries.validation.name'));
            }
        };
    }

    protected function extraRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value)) {
                $fail(__('entries.validation.extra'));
            } elseif (preg_match(self::ARABIC_DIGITS, $value) === 1) {
                $fail(__('entries.validation.english_digits'));
            } elseif (preg_match('/^['.self::ARABIC_LETTERS.'A-Za-z 0-9\/\\\\\-:.\x{060C},()_]+$/u', $value) !== 1) {
                $fail(__('entries.validation.extra'));
            }
        };
    }

    protected function mobileRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value)) {
                $fail(__('entries.validation.mobile'));
            } elseif (preg_match(self::ARABIC_DIGITS, $value) === 1) {
                $fail(__('entries.validation.english_digits'));
            } elseif (preg_match('/^01[0125][0-9]{8}$/', $value) !== 1) {
                $fail(__('entries.validation.mobile'));
            }
        };
    }

    protected function photoNumberRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value) || preg_match('/^[0-9]+$/', $value) !== 1) {
                $fail(__('entries.validation.english_digits'));
            }
        };
    }
}
