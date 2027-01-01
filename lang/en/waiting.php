<?php

// The "waiting for photo number" list and its add dialog (PRD 02 D2-1 –
// D2-3, D2-12 – D2-16, D2-45, D2-54; design: Waiting artboard, T-011;
// design-system.md DS-40; TDR-013).
return [
    'title' => 'Waiting for photo number',
    'subtitle' => 'Customers who entered their data and still need a photo number, from every day. Pick the customer after the shoot and add the photo number.',
    'count' => ':number waiting',
    'search' => 'Find by name or mobile',
    'search_placeholder' => 'Type the name or the last mobile digits',
    // Without "See customer mobile" (D2-54 g).
    'search_name' => 'Find by name',
    'search_name_placeholder' => 'Type the name',
    'sort' => 'Sort',
    'newest' => 'Newest first',
    'oldest' => 'Oldest first',
    'columns' => [
        'name' => 'Name',
        'entered' => 'Entered',
        'mobile' => 'Mobile',
        'photo_numbers' => 'Photo numbers',
        'action' => 'Action',
    ],
    'progress' => ':added of :expected',
    'add' => 'Add photo number',
    'no_results' => [
        'title' => 'No results',
        'hint' => 'Try another name or the last 4 mobile digits.',
        'hint_name' => 'Try another name.',
    ],
    'empty' => [
        'title' => 'Nobody is waiting for a photo number',
        'hint' => 'New customers appear here right away.',
    ],
    'dialog' => [
        'title' => 'Add photo number',
        'already' => 'Already added:',
        'hint' => 'Pick the prefix and type the number exactly as the camera shows it ("0045" is not "45").',
        'changed' => 'Someone else added numbers for this customer. Check the numbers and try again.',
    ],
    'saved' => [
        'complete' => 'Saved — moved to "Ready for printing"',
        'partial' => 'Saved — :number still missing',
    ],
];
