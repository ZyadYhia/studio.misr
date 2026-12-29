<?php

// The edit screen, and «تعديل» on the lists that open it (PRD 02 D2-59;
// design: Tablet artboard, "edit" context, T-014; design-system.md DS-44;
// TDR-013).
return [
    'title' => 'Edit customer data',
    'subtitle' => 'Change the data and press "Save" to review it before it is saved.',
    'entered' => [
        'today' => 'Saved today :time from the ":account" account',
        'yesterday' => 'Saved yesterday :time from the ":account" account',
        'day' => 'Saved :day :time from the ":account" account',
        'tablet' => ':entered (tablet)',
    ],
    'history' => 'History',
    'list_separator' => ', ',
    'window' => [
        'any_time' => 'The studio owner and the super admin can edit at any time.',
        'open' => 'You can edit this entry until :time (:left).',
        'own_numbers' => 'More than 10 minutes have passed since the data was saved, so only the studio owner can edit it now. You can correct the number you added until :time (:left).',
        'closed' => 'More than 10 minutes have passed since it was saved. Only the studio owner can edit it now.',
        'numbers_only' => 'You can only correct photo numbers. Editing the data is not in your permissions.',
        'left' => '1 minute left|:count minutes left',
        'time_up' => 'time is up',
    ],
    'changed' => [
        'title' => 'This entry changed',
        'text' => 'Someone else just changed this entry, and the screen now shows the latest data. Check it and save again.',
    ],
    'saved' => 'Changes saved',
    'numbers' => [
        'title' => 'Photo numbers',
        'hint_any' => 'You can correct any number at any time. Numbers are never removed, only corrected.',
        'hint_own' => 'You can correct a number you added within 10 minutes of adding it. Numbers are never removed.',
        'emptied' => "Type the right number. A number can't be removed.",
    ],
    'count' => [
        'hint' => 'Can\'t be lower than the photo numbers already added (:number). Raising it sends the entry back to "Waiting for photo number".',
        'too_low' => "Can't be lower than the photo numbers already added (:number).",
    ],
    'print_status' => 'Print status',
    'print_status_of' => 'Print status :number',
    'back' => 'Back',
    'leave' => [
        'title' => 'Your changes are not saved',
        'description' => 'If you go back now, the changes you typed will be lost.',
        'go' => 'Go back without saving',
        'stay' => 'Keep editing',
    ],
    'open' => [
        'edit' => 'Edit',
        'data_left' => 'Editable for 1 more minute|Editable for :count more minutes',
        'number_left' => 'You can correct the number you added for 1 more minute|You can correct the number you added for :count more minutes',
        'locked' => 'Owner edits only',
        'locked_why' => 'More than 10 minutes since it was saved: only the studio owner can edit it',
    ],
];
