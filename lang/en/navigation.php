<?php

// The sidebar, the placeholder screens and the 403 page (design-system.md DS-25; TDR-013).
return [
    'label' => 'Menu',
    'toggle' => 'Toggle menu',
    'groups' => [
        'daily' => 'Daily work',
        'management' => 'Management',
    ],
    'screens' => [
        'customer_entry' => 'Customer entry',
        'waiting_for_photo_number' => 'Waiting for photo number',
        'ready_for_printing' => 'Ready for printing',
        'search' => 'Search',
        'printing_report' => 'Printing report',
        'activity_history' => 'Activity history',
        'settings' => 'Settings',
        'accounts' => 'Accounts',
        'roles_and_permissions' => 'Roles & permissions',
    ],
    'placeholder' => 'This screen is not ready yet.',
    'forbidden' => [
        'title' => 'Not allowed',
        'message' => "You don't have permission to open this page.",
        'back' => 'Back to home',
    ],
];
