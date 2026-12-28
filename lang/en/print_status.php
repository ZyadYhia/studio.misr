<?php

// The print status badge, control and photo dialog, shared by every screen
// that shows an entry (PRD 02 D2-9, D2-32, D2-42, D2-53, D2-55; design: Ready
// and Search artboards, T-025; design-system.md DS-39; TDR-013).
return [
    'printed' => 'Printed',
    'not_printed' => 'Not printed',
    'partly' => ':printed of :total printed',
    'mark' => 'Mark printed',
    'set_back' => 'Set back to not printed',
    'dialog' => [
        'title' => 'Which photos were printed?',
        'description' => ':name: tick the photos that were printed, and untick any photo not printed yet or to set back to not printed.',
        'description_missing' => ':name is still missing a photo number: untick any photo to set back to not printed. Photos not printed yet can be ticked once the other numbers are added.',
    ],
    'saved' => 'Saved — :printed of :total printed',
    'changed' => "Someone else changed this customer's data. The screen now shows the latest version.",
    'missing' => 'This customer is still missing a photo number. Add the other numbers first.',
];
