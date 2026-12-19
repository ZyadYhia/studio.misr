<?php

// The sidebar, the header, the placeholder screens and the 403 page (design-system.md DS-25; TDR-013).
return [
    'label' => 'القائمة',
    'app_subtitle' => 'نظام بيانات الصور',
    'close' => 'إغلاق',
    'toggle' => 'إظهار أو إخفاء القائمة',
    'groups' => [
        'daily' => 'العمل اليومي',
        'management' => 'الإدارة',
    ],
    'screens' => [
        'customer_entry' => 'إدخال بيانات عميل',
        'waiting_for_photo_number' => 'في انتظار رقم الصورة',
        'ready_for_printing' => 'جاهز للطباعة',
        'search' => 'البحث',
        'printing_report' => 'تقرير الطباعة',
        'activity_history' => 'سجل النشاط',
        'settings' => 'الإعدادات',
        'accounts' => 'الحسابات',
        'roles_and_permissions' => 'الأدوار والصلاحيات',
    ],
    // The live-connection indicator in the header (DS-27, TDR-018).
    'live' => [
        'connected' => 'متصل — التحديث مباشر',
        'disconnected' => 'غير متصل — جاري إعادة الاتصال',
    ],
    'placeholder' => 'هذه الشاشة قيد التنفيذ',
    'forbidden' => [
        'title' => 'غير مسموح',
        'message' => 'ليس لديك صلاحية لفتح هذه الصفحة',
        'back' => 'الرجوع للصفحة الرئيسية',
    ],
];
