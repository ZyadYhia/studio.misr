<?php

namespace App\Enums;

/**
 * A user's language (PRD 00 D21).
 */
enum Locale: string
{
    case Arabic = 'ar';
    case English = 'en';

    /**
     * Arabic reads right to left, English left to right (TDR-004, TDR-013).
     */
    public function direction(): string
    {
        return match ($this) {
            self::Arabic => 'rtl',
            self::English => 'ltr',
        };
    }
}
