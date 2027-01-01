<?php

// The "waiting for photo number" list and its add dialog (PRD 02 D2-1 –
// D2-3, D2-12 – D2-16, D2-45, D2-54; design: Waiting artboard, T-011;
// design-system.md DS-40; TDR-013).
return [
    'title' => 'في انتظار رقم الصورة',
    'subtitle' => 'العملاء اللي سجلوا بياناتهم ولسه محتاجين رقم الصورة، من كل الأيام. اختار العميل بعد التصوير وضيف رقم الصورة.',
    'count' => ':number في الانتظار',
    'search' => 'بحث بالاسم أو الموبايل',
    'search_placeholder' => 'اكتب الاسم أو آخر أرقام الموبايل',
    // Without "See customer mobile" (D2-54 g).
    'search_name' => 'بحث بالاسم',
    'search_name_placeholder' => 'اكتب الاسم',
    'sort' => 'الترتيب',
    'newest' => 'الأحدث أولاً',
    'oldest' => 'الأقدم أولاً',
    'columns' => [
        'name' => 'الاسم',
        'entered' => 'وقت الإدخال',
        'mobile' => 'الموبايل',
        'photo_numbers' => 'أرقام الصور',
        'action' => 'إجراء',
    ],
    'progress' => ':added من :expected',
    'add' => 'إضافة رقم الصورة',
    'no_results' => [
        'title' => 'مفيش نتائج',
        'hint' => 'جرّب اسم تاني أو آخر 4 أرقام من الموبايل.',
        'hint_name' => 'جرّب اسم تاني.',
    ],
    'empty' => [
        'title' => 'مفيش حد في انتظار رقم الصورة',
        'hint' => 'أي عميل جديد هيظهر هنا على طول.',
    ],
    'dialog' => [
        'title' => 'إضافة رقم الصورة',
        'already' => 'أرقام مضافة:',
        'hint' => 'اختار البادئة واكتب الرقم زي ما هو على الكاميرا بالظبط («0045» غير «45»).',
        'changed' => 'حد تاني ضاف أرقام للعميل ده. راجع الأرقام وحاول تاني.',
    ],
    'saved' => [
        'complete' => 'تم الحفظ — انتقل إلى «جاهز للطباعة»',
        'partial' => 'تم الحفظ — متبقي :number رقم',
    ],
];
