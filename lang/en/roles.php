<?php

// The built-in roles' labels, shown under the user's name (PRD 03 D3-46), and
// the roles & permissions screen (PRD 03 D3-37 – D3-40, D3-55 – D3-58; design:
// Roles artboard, T-017; TDR-013).
return [
    'super_admin' => 'Super admin',
    'studio_owner' => 'Studio owner',
    'staff' => 'Staff',
    'client' => 'Client (عميل)',
    'screen' => [
        'title' => 'Roles & permissions',
        'subtitle' => 'Create a role by combining the existing permissions, or change what the studio owner and staff may do. Super admin only.',
        'create' => 'Create role',
        'roles' => 'Roles',
        'rename' => 'Rename',
        'delete' => 'Delete',
        'save' => 'Save permissions',
        'save_hint' => 'Users get the new menu on their next reload. Every change is in the activity history.',
        'accounts' => [
            'none' => 'No accounts',
            'one' => '1 account',
            'many' => ':count accounts',
        ],
        'built_in' => 'Built-in',
        'custom' => 'Added',
        'super_fixed' => 'The super admin always has every permission; the role is never edited.',
        'client_fixed' => 'The "عميل" role stays fixed to the customer form and can’t be edited.',
        'used' => 'A role with accounts can’t be deleted',
        'create_subtitle' => 'After creating it, tick its permissions. New permissions only come with code.',
        'rename_title' => 'Rename role',
        'name' => 'Role name',
        'name_placeholder' => 'e.g. Photographer',
        'cancel' => 'Cancel',
        'create_submit' => 'Create',
        'rename_submit' => 'Save',
        'delete_title' => 'Delete the role ":name"?',
        'delete_subtitle' => 'No account has this role. Deleting it changes no data.',
        'validation' => [
            'name_required' => 'Type the role name.',
            'name_taken' => 'A role with this name already exists.',
        ],
    ],
    'groups' => [
        'daily_work' => 'Daily work',
        'management' => 'Management',
        'own_account' => 'Own account & system',
    ],
    // Keyed by App\Enums\Permission value, so `entries.create` is
    // `roles.permissions.entries.create`.
    'permissions' => [
        'entries' => [
            'create' => 'Enter customer data',
            'search' => 'Search and copy',
            'see_mobile' => 'See customer mobile',
            'mark_printed' => 'Mark printed / set back',
            'edit_recent' => 'Edit entry data (within 10 min)',
            'edit_any' => 'Edit entry data (any time)',
        ],
        'photo_numbers' => [
            'add' => 'Add photo number',
            'correct_own_recent' => 'Correct photo number (within 10 min)',
            'correct_any' => 'Correct photo number (any time)',
        ],
        'tablet' => [
            'log_in' => 'Log the tablet in as "عميل"',
        ],
        'reports' => [
            'printing' => [
                'view' => 'View printing report',
            ],
        ],
        'settings' => [
            'manage' => 'Manage system settings',
        ],
        'accounts' => [
            'staff' => [
                'manage' => 'Create / disable / re-enable staff accounts',
            ],
            'owner' => [
                'create' => 'Create studio owner accounts',
            ],
            'client' => [
                'create' => 'Create "عميل" accounts',
            ],
        ],
        'activity_log' => [
            'view' => 'View edit history',
        ],
        'backups' => [
            'status' => 'See backup status',
        ],
        'own_account' => [
            'login_method' => 'Change own login method and PIN / password',
            'profile' => 'Edit own name and username',
        ],
    ],
];
