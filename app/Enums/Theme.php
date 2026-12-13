<?php

namespace App\Enums;

/**
 * A user's light / dark choice. A null theme on the user means follow the device (design-system.md DS-6, DS-7).
 */
enum Theme: string
{
    case Light = 'light';
    case Dark = 'dark';
}
