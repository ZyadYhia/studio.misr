<?php

namespace App\Enums;

/**
 * Several photos: the same caption for all of them, or a different caption
 * for each photo (PRD 00 D20, PRD 01 D1-9, D1-26, D1-27).
 */
enum CaptionMode: string
{
    case Same = 'same';
    case Different = 'different';
}
