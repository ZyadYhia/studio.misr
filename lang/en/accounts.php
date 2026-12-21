<?php

// The accounts screen (PRD 03, T-008; design: Accounts artboard; TDR-013).
return [
    'title' => 'Accounts',
    'subtitle' => 'Staff, studio owner and the tablet\'s "عميل" accounts. Accounts are never deleted, only disabled.',
    'note' => 'The studio owner creates and disables staff accounts and resets their PINs. Disabling an owner account or changing roles is for the super admin only.',
    'columns' => [
        'name' => 'Name',
        'username' => 'Username',
        'role' => 'Role',
        'method' => 'Login method',
        'status' => 'Status',
        'actions' => 'Actions',
    ],
    'methods' => [
        'pin' => 'PIN (4 digits)',
        'password' => 'Password',
    ],
    'status' => [
        'active' => 'Active',
        'disabled' => 'Disabled',
        'locked' => 'Locked (3 minutes)',
    ],
    'super_only' => 'Super admin only',
    'create' => [
        'button' => 'Create account',
        'subtitle' => 'The new account can log in right away with its name and PIN.',
        'name_placeholder' => 'e.g. حسام فتحي',
        'username_hint' => 'Latin letters, must be unique.',
        'submit' => 'Create',
    ],
    'secret' => [
        'method' => 'Login method',
        'pin_label' => 'PIN',
        'password_label' => 'Password',
        'pin_hint' => '4 English digits (0–9).',
        'password_hint' => 'A strong password.',
    ],
    'reset' => [
        'pin_button' => 'Reset PIN',
        'login_button' => 'Reset login',
        'pin_title' => 'New PIN for :name',
        'login_title' => 'New login for :name',
        'subtitle' => 'They log in with the new one next time.',
    ],
    'disable' => [
        'button' => 'Disable',
        'title' => 'Disable :name?',
        'subtitle' => 'They can’t log in until the account is re-enabled. Their data and history stay.',
    ],
    'role' => [
        'button' => 'Role',
        'title' => 'Change role of :name',
        'subtitle' => 'The role sets the screens and permissions. They see the change on their next reload.',
        'uses_password' => 'This account logs in with a password. Reset it to a PIN first.',
    ],
    'enable' => 'Re-enable',
    'cancel' => 'Cancel',
    'save' => 'Save',
    'validation' => [
        'name_required' => 'Enter the name.',
        'name_max' => 'The name is too long.',
        'username_required' => 'Enter the username.',
        'username_max' => 'The username is too long.',
        'username_format' => 'Usernames use English letters, digits and . _ - only, with no spaces.',
        'username_taken' => 'This username is already taken.',
        'role' => 'Choose a role from the list.',
        'method' => 'Choose a login method.',
        'secret_required' => 'Enter the PIN or password.',
        'pin' => 'A PIN is exactly 4 English digits (0–9).',
        'password_max' => 'The password is too long.',
    ],
];
