<?php

// The sidebar, the header, the placeholder screens and the 403 page (design-system.md DS-25; TDR-013).
return [
    'label' => 'Menu',
    'app_subtitle' => 'Photo captions system',
    'logo_alt' => 'Misr Studio',
    'close' => 'Close',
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
    // The live-connection indicator in the header (DS-27, TDR-018).
    'live' => [
        'connected' => 'Connected — live updates',
        'disconnected' => 'Offline — reconnecting',
    ],
    // The failed-backup banner at the top of every page (DS-36, T-026).
    'backup' => [
        'failed' => 'The last backup failed (:time). The system will try again automatically.',
        'upload_waiting' => 'The last backup was made on this computer but is not uploaded to Google Drive yet. It uploads automatically when the internet is back.',
        'today' => 'today :time',
        'on_date' => ':date :time',
        'am' => ':time AM',
        'pm' => ':time PM',
    ],
    // The user menu link to "My account settings" (T-024).
    'my_account' => 'My account settings',
    'placeholder' => 'This screen is not ready yet.',
    'forbidden' => [
        'title' => 'Not allowed',
        'message' => "You don't have permission to open this page.",
        'back' => 'Back to my home page',
    ],
];
