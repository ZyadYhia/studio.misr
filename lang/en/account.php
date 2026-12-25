<?php

// "My account settings" (PRD 03 D3-60, the My account settings design; T-024).
return [
    'title' => 'My account settings',
    'subtitle' => 'Your name, username and how you log in.',
    'saved' => 'Saved',
    'profile' => [
        'title' => 'Details',
        'name' => 'Name',
        'name_hint' => 'Shown in the login list and the reports.',
        'username' => 'Username',
        'username_hint' => 'Latin letters, must be unique.',
        'save' => 'Save',
    ],
    'login' => [
        'title' => 'Login method',
        'description' => 'Log in with a 4-digit PIN or a password. The one you choose is asked at your next login.',
        'pin' => 'PIN',
        'password' => 'Password',
        'new_pin' => 'New PIN',
        'confirm_pin' => 'Confirm PIN',
        'new_password' => 'New password',
        'confirm_password' => 'Confirm password',
        'pin_hint' => '4 English digits (0–9).',
        'password_hint' => 'Use a strong password you don’t use anywhere else.',
        'save' => 'Save login method',
        'saved' => 'Saved — use it at your next login',
        'mismatch' => "The confirmation doesn't match.",
    ],
    'staff_note' => 'Your PIN is changed by the studio owner from the accounts screen.',
];
