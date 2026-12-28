<?php

// The print status badge, control and photo dialog, shared by every screen
// that shows an entry (PRD 02 D2-9, D2-32, D2-42, D2-53, D2-55; design: Ready
// and Search artboards, T-025; design-system.md DS-39; TDR-013).
return [
    'printed' => 'تمت الطباعة',
    'not_printed' => 'لم تُطبع',
    'partly' => 'طُبع :printed من :total',
    'mark' => 'تمت الطباعة',
    'set_back' => 'رجوع لـ «لم تُطبع»',
    'dialog' => [
        'title' => 'إيه الصور اللي اتطبعت؟',
        'description' => ':name: علّم على الصور اللي اتطبعت، وشيل العلامة من أي صورة لسه ما اتطبعتش أو عايز ترجّعها «لم تُطبع».',
        'description_missing' => ':name لسه ناقصه رقم صورة: شيل العلامة من أي صورة عايز ترجّعها «لم تُطبع». الصور اللي لسه ما اتطبعتش تتعلّم بعد إضافة باقي الأرقام.',
    ],
    'saved' => 'تم الحفظ — طُبع :printed من :total',
    'changed' => 'حد تاني غيّر بيانات العميل ده. الشاشة اتحدثت بآخر نسخة.',
    'missing' => 'العميل ده لسه ناقصه رقم صورة. ضيف باقي الأرقام الأول.',
];
