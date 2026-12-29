<?php

// The "ready for printing" list (PRD 02 D2-15, D2-18, D2-41, D2-45, D2-51 –
// D2-53, D2-56; design: Ready artboard, T-012; design-system.md DS-38;
// TDR-013).
return [
    'title' => 'Ready for printing',
    'subtitle' => 'Customers with all their photo numbers added and not printed yet, day by day.',
    'count' => ':number not printed',
    'day' => 'Day',
    'other_day' => 'Another day',
    'sort' => 'Sort',
    'newest' => 'Newest first',
    'oldest' => 'Oldest first',
    'columns' => [
        'photo_number' => 'Photo number',
        'name' => 'Name',
        'entered' => 'Entered',
        'status' => 'Status',
        'action' => 'Action',
    ],
    'note' => 'An entry marked printed leaves the list when the page refreshes or the day changes. One with several photos stays until all of them are printed. It can be set back to not printed from search at any time.',
    'empty' => [
        'title' => 'Nothing is ready for printing on this day.',
        'hint' => 'Pick another day, or add photo numbers from "Waiting for photo number".',
    ],
    // How many customers, used inside the texts below.
    'people' => '1 customer|:count customers',
    'printed' => [
        'button' => 'Mark all printed',
        'title' => 'Mark :people as printed?',
        'description' => 'Every customer still not printed on the chosen day is marked printed with all their photos, and every photo counts in the printing report.',
        'saved' => ':people marked printed',
    ],
    'not_printed' => [
        'button' => 'Set all back to not printed',
        'title' => 'Set :people back to not printed?',
        'description' => 'Every customer marked printed and still shown in the list goes back to not printed. Printings already recorded still count in the printing report.',
        'saved' => ':people set back to not printed',
    ],
    'saved_some' => ':saved. :people changed by someone else, so not changed here.',
    'saved_none' => '1 customer was changed by someone else, so nothing changed here.|:count customers were changed by someone else, so nothing changed here.',
];
