<?php

namespace App\Enums;

/**
 * The three groups of the roles screen's permission checklist, in the order
 * of the Roles & permissions design (PRD 03 D3-54).
 */
enum PermissionGroup: string
{
    case DailyWork = 'daily_work';
    case Management = 'management';
    case OwnAccount = 'own_account';
}
