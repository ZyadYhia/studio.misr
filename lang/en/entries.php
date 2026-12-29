<?php

// The customer form, on the tablet ("عميل") and the staff PC (PRD 01; PRD 02
// D2-3, D2-16, D2-49, D2-50; design: Tablet and EntryForm artboards, T-010;
// design-system.md DS-22, DS-23, DS-37; TDR-013).
return [
    'tablet' => [
        'title' => 'Your photo details',
        'subtitle' => 'Type the text you want printed under your photo.',
    ],
    'staff' => [
        'title' => 'Customer entry',
        'subtitle' => 'Enter the customer data. If the customer was already photographed, add the photo number on this screen.',
        'subtitle_no_photo_number' => 'Enter the customer data.',
    ],
    'banner' => 'Please make sure the data you entered is correct.',
    'count' => [
        'label' => 'Number of photos',
        'hint' => 'Starts at one photo; add more if needed.',
        'less' => 'Fewer',
        'more' => 'More',
    ],
    'mode' => [
        'label' => 'Text under the photos',
        'same' => 'Same text for all photos',
        'different' => 'Different text per photo',
    ],
    'photo' => 'Photo :number',
    'fields' => [
        'name' => 'Name',
        'name_placeholder' => 'Type the name',
        'extra_1' => 'Extra info 1',
        'extra_2' => 'Extra info 2',
        'extra_placeholder' => 'Add extra info',
        'mobile' => 'Mobile number',
        'mobile_placeholder' => '01xxxxxxxxx',
        'optional' => '(optional)',
    ],
    'photo_numbers' => [
        'title' => 'Photo number (optional)',
        'hint' => 'If the customer was already photographed: pick the prefix and type the number as the camera shows it.',
        'slot' => 'Photo number :number',
        'prefix' => 'Prefix',
        'number' => 'Number',
        'duplicate' => ':number was already used today. Check it — you can still save.',
    ],
    'save' => 'Save',
    'cancel' => 'Cancel',
    'confirm' => [
        'title' => 'Check the data before saving',
        'description' => 'Make sure everything is written correctly.',
        'back' => 'Back to edit',
        'confirm' => 'Confirm',
    ],
    'saved' => [
        'thanks' => 'Thank you',
        'go_to_photographer' => 'Thank you, please go to the photographer.',
    ],
    'save_failed' => 'The data was not saved. Please try again.',
    'validation' => [
        'name_required' => 'Type the name',
        'name' => 'Arabic letters and spaces only, no tashkeel or marks',
        'extra' => 'Only Arabic and English letters, spaces, English digits and / \ - : . ، , ( ) _ are allowed',
        'english_digits' => 'Type the digits in English (0–9)',
        'mobile' => 'Egyptian mobile: 11 digits starting with 010, 011, 012 or 015',
        'prefix' => 'Pick the prefix',
    ],
    // An entry's row, on every list (D2-54).
    'no_info' => 'No extra info',
    'today' => 'Today',
    'yesterday' => 'Yesterday',
];
