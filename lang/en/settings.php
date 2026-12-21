<?php

// The settings screen: photo number prefixes (PRD 02 D2-19, D2-22 – D2-26,
// D2-38 – D2-40; design-system.md DS-32; TDR-013).
return [
    'title' => 'Settings',
    'description' => 'System settings. For the studio owner and the super admin only.',
    'prefixes' => [
        'title' => 'Photo number prefixes',
        'description' => 'The fixed part of the camera number. Staff pick the prefix from a list and type only the number.',
        'default' => 'Default',
        'make_default' => 'Make default',
        'edit' => 'Edit',
        'delete' => 'Delete',
        'save' => 'Save',
        'cancel' => 'Cancel',
        'edit_hint' => 'Photo numbers saved before keep their value.',
        'add' => 'Add a prefix',
        'add_button' => 'Add',
        'add_hint' => 'Type it as the camera shows it. Any characters are allowed, but it must be unique.',
        'duplicate' => 'This prefix already exists',
        'required' => 'Type the prefix',
        'no_default' => 'There is no default prefix now, so the prefix list opens empty and staff must pick one. Mark one as default.',
        'last' => 'At least one prefix must always exist, so the last one can’t be deleted.',
        'delete_title' => 'Delete the prefix :value?',
        'delete_description' => 'It won’t be offered any more. Photo numbers already saved with it stay as they are.',
    ],
];
