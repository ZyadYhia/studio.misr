<?php

// The built-in roles' labels, shown under the user's name (PRD 03 D3-46), and
// the roles & permissions screen (PRD 03 D3-37 – D3-40, D3-54 – D3-57; design:
// Roles artboard, T-017; TDR-013).
return [
    'super_admin' => 'مدير النظام',
    'studio_owner' => 'صاحب الاستوديو',
    'staff' => 'موظف',
    'client' => 'عميل',
    'screen' => [
        'title' => 'الأدوار والصلاحيات',
        'subtitle' => 'اعمل دور جديد بتجميع الصلاحيات الموجودة، أو غيّر صلاحيات صاحب الاستوديو والموظف. لمدير النظام بس.',
        'create' => 'إنشاء دور',
        'roles' => 'الأدوار',
        'rename' => 'إعادة تسمية',
        'delete' => 'حذف',
        'save' => 'حفظ الصلاحيات',
        'save_hint' => 'المستخدمين بيشوفوا القائمة الجديدة عند تحديث الصفحة. كل تغيير بيتسجل في سجل النشاط.',
        'accounts' => [
            'none' => 'مفيش حسابات',
            'one' => 'حساب واحد',
            'many' => ':count حسابات',
        ],
        'built_in' => 'أساسي',
        'custom' => 'مضاف',
        'super_fixed' => 'مدير النظام عنده كل الصلاحيات دايمًا، ودوره مبيتعدلش.',
        'client_fixed' => 'دور «عميل» ثابت على شاشة إدخال البيانات بس، ومبيتعدلش.',
        'used' => 'مينفعش تحذف دور عليه حسابات',
        'create_subtitle' => 'بعد ما تنشئه، اختار صلاحياته من القائمة. الصلاحيات الجديدة بتيجي مع البرمجة بس.',
        'rename_title' => 'إعادة تسمية الدور',
        'name' => 'اسم الدور',
        'name_placeholder' => 'مثال: مصوّر',
        'cancel' => 'إلغاء',
        'create_submit' => 'إنشاء',
        'rename_submit' => 'حفظ',
        'delete_title' => 'حذف دور «:name»؟',
        'delete_subtitle' => 'الدور مش عليه أي حسابات. الحذف مبيأثرش على أي بيانات.',
        'validation' => [
            'name_required' => 'اكتب اسم الدور.',
            'name_taken' => 'فيه دور بالاسم ده.',
        ],
    ],
    'groups' => [
        'daily_work' => 'العمل اليومي',
        'management' => 'الإدارة',
        'own_account' => 'الحساب الشخصي والنظام',
    ],
    // Keyed by App\Enums\Permission value, so `entries.create` is
    // `roles.permissions.entries.create`.
    'permissions' => [
        'entries' => [
            'create' => 'إدخال بيانات العملاء',
            'search' => 'البحث والنسخ',
            'see_mobile' => 'رؤية موبايل العميل',
            'mark_printed' => 'تمت الطباعة / رجوع لـ «لم تُطبع»',
            'edit_recent' => 'تعديل البيانات (خلال 10 دقايق)',
            'edit_any' => 'تعديل البيانات (في أي وقت)',
        ],
        'photo_numbers' => [
            'add' => 'إضافة رقم الصورة',
            'correct_own_recent' => 'تصحيح رقم الصورة (خلال 10 دقايق)',
            'correct_any' => 'تصحيح رقم الصورة (في أي وقت)',
        ],
        'tablet' => [
            'log_in' => 'تسجيل دخول التابلت كـ «عميل»',
        ],
        'reports' => [
            'printing' => [
                'view' => 'رؤية تقرير الطباعة',
            ],
        ],
        'settings' => [
            'manage' => 'إدارة إعدادات النظام',
        ],
        'accounts' => [
            'staff' => [
                'manage' => 'إنشاء / إيقاف / إعادة تفعيل حسابات الموظفين',
            ],
            'owner' => [
                'create' => 'إنشاء حسابات أصحاب الاستوديو',
            ],
            'client' => [
                'create' => 'إنشاء حسابات «عميل»',
            ],
        ],
        'activity_log' => [
            'view' => 'رؤية سجل النشاط',
        ],
        'backups' => [
            'status' => 'رؤية حالة النسخ الاحتياطي',
        ],
        'own_account' => [
            'login_method' => 'تغيير طريقة الدخول والرقم السري الخاص',
            'profile' => 'تعديل الاسم واسم المستخدم الخاص',
        ],
    ],
];
