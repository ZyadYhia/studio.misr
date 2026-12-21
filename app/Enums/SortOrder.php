<?php

namespace App\Enums;

/**
 * The sort dropdown's two choices (PRD 02 D2-45, design-system.md DS-24):
 * «الأحدث أولاً» / «الأقدم أولاً».
 */
enum SortOrder: string
{
    case NewestFirst = 'newest';
    case OldestFirst = 'oldest';
}
