declare namespace App {
namespace DataTransferObjects {
namespace Output {
export type AccountAbilitiesData = {
creatableRoles: App.Enums.Role[],
manageOwnerAccounts: boolean,
manageOtherAccounts: boolean,
};
export type AccountData = {
id: number,
name: string,
username: string,
role: string | null,
loginMethod: App.Enums.LoginMethod,
isActive: boolean,
isLocked: boolean,
};
export type BackupResultData = {
status: App.Enums.BackupStatus,
at: string,
pendingUpload: boolean,
error: string | null,
};
export type LoginAccountData = {
username: string,
name: string,
canUsePassword: boolean,
};
export type LoginUserData = {
username: string,
name: string,
};
export type PhotoNumberPrefixData = {
id: number,
value: string,
isDefault: boolean,
};
}
}
namespace Enums {
export type BackupStatus = 'success' | 'failed';
export type BroadcastChannel = 'entries' | 'accounts' | 'settings' | 'backup-status' | 'history' | 'roles';
export type Locale = 'ar' | 'en';
export type LoginMethod = 'pin' | 'password';
export type Permission = 'entries.create' | 'photo_numbers.add' | 'photo_numbers.correct_own_recent' | 'photo_numbers.correct_any' | 'entries.search' | 'entries.see_mobile' | 'entries.mark_printed' | 'entries.edit_recent' | 'entries.edit_any' | 'reports.printing.view' | 'settings.manage' | 'accounts.staff.manage' | 'accounts.owner.create' | 'accounts.client.create' | 'accounts.owner.status' | 'own_account.login_method' | 'own_account.profile' | 'roles.manage' | 'roles.assign' | 'system.core' | 'system.monitoring' | 'activity_log.view' | 'backups.status' | 'tablet.log_in';
export type PrintAction = 'printed' | 'unprinted';
export type PrintStatus = 'not_printed' | 'printed';
export type Role = 'super_admin' | 'studio_owner' | 'staff' | 'client';
export type Screen = 'entries.create' | 'entries.waiting' | 'entries.ready' | 'search.index' | 'reports.printing' | 'activity.index' | 'photo-number-prefixes.index' | 'accounts.index' | 'roles.index';
export type Theme = 'light' | 'dark';
}
}
declare namespace Illuminate {
export type CursorPaginator<TKey, TValue> = {
data: TKey extends string ? Record<TKey, TValue> : TValue[],
links: {
url: string | null,
label: string,
active: boolean,
}[],
meta: {
path: string,
per_page: number,
next_cursor: string | null,
next_page_url: string | null,
prev_cursor: string | null,
prev_page_url: string | null,
},
};
export type CursorPaginatorInterface<TKey, TValue> = Illuminate.CursorPaginator<TKey, TValue>;
export type LengthAwarePaginator<TKey, TValue> = {
data: TKey extends string ? Record<TKey, TValue> : TValue[],
links: {
url: string | null,
label: string,
active: boolean,
}[],
meta: {
total: number,
current_page: number,
first_page_url: string,
from: number | null,
last_page: number,
last_page_url: string,
next_page_url: string | null,
path: string,
per_page: number,
prev_page_url: string | null,
to: number | null,
},
};
export type LengthAwarePaginatorInterface<TKey, TValue> = Illuminate.LengthAwarePaginator<TKey, TValue>;
}
declare namespace Spatie {
namespace LaravelData {
export type CursorPaginatedDataCollection<TKey, TValue> = Illuminate.CursorPaginator<TKey, TValue>;
export type PaginatedDataCollection<TKey, TValue> = Illuminate.LengthAwarePaginator<TKey, TValue>;
}
}
