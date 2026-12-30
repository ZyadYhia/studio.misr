<?php

// The owner's printing report (PRD 00 D16; PRD 02 D2-58; design: Report
// artboard, T-015; design-system.md DS-43; TDR-013).
return [
    'title' => 'Printing report',
    'subtitle' => 'How many photos were printed in the chosen period, in total and per staff member. Updates live after every printing.',
    'period' => 'Period',
    'periods' => [
        'today' => 'Today',
        'yesterday' => 'Yesterday',
        'last_7_days' => 'Last 7 days',
        'day' => 'A day',
        'range' => 'From – to',
    ],
    'day' => 'Day',
    'from' => 'From',
    'to' => 'To',
    'counted' => [
        'month' => ':from – :to',
        'between' => 'From :from to :to',
        'since' => 'From :from until today',
        'until' => 'Until :to',
    ],
    'total' => 'Photos printed',
    'total_hint' => 'Each photo counts on its own, and every printing counts, reprints too',
    'staff' => 'Per staff member',
    'staff_hint' => 'By who marked it printed',
    'none' => 'No photos were printed in this period.',
    'names' => [
        'show' => 'Show printed customer names',
        'hidden' => 'Tick to list the customer names printed in this period.',
        'sort' => 'Sort',
        'newest' => 'Newest first',
        'oldest' => 'Oldest first',
        'name' => 'Name',
        'photo_number' => 'Photo number',
        'entered' => 'Entered',
        'printed_by' => 'Printed by',
        'more' => 'Show more',
    ],
];
