declare namespace App {
namespace DataTransferObjects {
namespace Output {
export type AccountAbilitiesData = {
creatableRoles: App.Enums.Role[],
manageOwnerAccounts: boolean,
manageOtherAccounts: boolean,
changeRoles: boolean,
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
export type ActivityChangeData = {
field: string,
old: string | null,
new: string | null,
hidden: boolean,
};
export type ActivityEntryData = {
id: number,
name: string,
photoNumbers: string[],
};
export type ActivityFiltersData = {
user: string | null,
group: App.Enums.ActivityGroup | null,
from: string | null,
to: string | null,
photoNumber: string | null,
entry: number | null,
sort: App.Enums.SortOrder,
error: App.Enums.ActivityFilterError | null,
};
export type ActivityPageData = {
rows: App.DataTransferObjects.Output.ActivityRowData[],
page: number,
from: number,
to: number,
total: number,
hasPrevious: boolean,
hasNext: boolean,
};
export type ActivityRowData = {
id: number,
action: string,
group: App.Enums.ActivityGroup | null,
date: string,
time: string,
isToday: boolean,
userName: string | null,
role: string | null,
account: string | null,
ip: string | null,
userAgent: string | null,
subjectName: string | null,
subjectRole: string | null,
subjectLabel: App.Enums.ActivitySubjectLabel | null,
photoNumbers: string[],
changes: App.DataTransferObjects.Output.ActivityChangeData[],
};
export type ActivityUserData = {
id: number,
name: string,
};
export type BackupNoticeData = {
uploadWaiting: boolean,
date: string,
time: string,
isPm: boolean,
isToday: boolean,
};
export type BackupResultData = {
status: App.Enums.BackupStatus,
at: string,
pendingUpload: boolean,
error: string | null,
copyMade: boolean,
};
export type ChangedEntryData = {
id: number,
version: number,
};
export type EditedEntryData = {
id: number,
name: string,
extra1: string | null,
extra2: string | null,
mobile: string | null,
date: string,
time: string,
isToday: boolean,
isYesterday: boolean,
isThisYear: boolean,
enteredBy: string,
enteredOnTablet: boolean,
photoNumbers: App.DataTransferObjects.Output.EditedPhotoNumberData[],
print: App.DataTransferObjects.Output.PrintStatusData,
canEditData: boolean,
canAddNumbers: boolean,
window: App.Enums.EntryEditWindow,
closesAt: string | null,
secondsLeft: number | null,
};
export type EditedPhotoNumberData = {
id: number,
prefix: string,
number: string,
status: App.Enums.PrintStatus,
canCorrect: boolean,
};
export type EntryEditAccessData = {
anyTime: boolean,
dataSecondsLeft: number | null,
numberSecondsLeft: number | null,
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
export type OwnAccountAbilitiesData = {
editProfile: boolean,
changeLogin: boolean,
};
export type OwnAccountData = {
name: string,
username: string,
loginMethod: App.Enums.LoginMethod,
canUsePassword: boolean,
};
export type PermissionGroupData = {
group: App.Enums.PermissionGroup,
permissions: App.Enums.Permission[],
};
export type PhotoNumberPrefixData = {
id: number,
value: string,
isDefault: boolean,
};
export type PhotoPrintStatusData = {
id: number,
fullNumber: string,
status: App.Enums.PrintStatus,
};
export type PrintReportData = {
from: string | null,
to: string | null,
total: number,
staff: App.DataTransferObjects.Output.PrintReportStaffData[],
names: App.DataTransferObjects.Output.PrintReportNameData[],
};
export type PrintReportFiltersData = {
period: App.Enums.PrintReportPeriod,
day: string | null,
from: string | null,
to: string | null,
sort: App.Enums.SortOrder,
page: number,
today: string,
error: App.Enums.ActivityFilterError | null,
};
export type PrintReportNameData = {
id: number,
name: string,
photoNumber: string,
date: string,
time: string,
isToday: boolean,
isYesterday: boolean,
isThisYear: boolean,
printedBy: string,
};
export type PrintReportStaffData = {
id: number,
name: string,
count: number,
};
export type PrintStatusChangedData = {
saved: boolean,
latest: App.DataTransferObjects.Output.PrintStatusData,
};
export type PrintStatusData = {
entryId: number,
version: number,
status: App.Enums.PrintStatus,
photosPrinted: number,
photosExpected: number,
photos: App.DataTransferObjects.Output.PhotoPrintStatusData[],
};
export type PrintStatusesChangedData = {
changed: App.DataTransferObjects.Output.ChangedEntryData[],
skipped: number,
latest: App.DataTransferObjects.Output.PrintStatusData[],
};
export type ReadyEntryData = {
id: number,
name: string,
info: string | null,
enteredAt: number,
date: string,
time: string,
isToday: boolean,
isYesterday: boolean,
isThisYear: boolean,
print: App.DataTransferObjects.Output.PrintStatusData,
};
export type ReadyFiltersData = {
day: string,
today: string,
yesterday: string,
sort: App.Enums.SortOrder,
};
export type RoleData = {
id: number,
name: string,
builtIn: boolean,
fixed: boolean,
accountsCount: number,
permissions: string[],
};
export type SearchFiltersData = {
photoNumber: string | null,
name: string | null,
mobile: string | null,
status: App.Enums.SearchStatus | null,
period: App.Enums.SearchPeriod | null,
from: string | null,
to: string | null,
older: boolean,
sort: App.Enums.SortOrder,
page: number,
today: string,
error: App.Enums.ActivityFilterError | null,
};
export type SearchResultData = {
id: number,
name: string,
extra1: string | null,
extra2: string | null,
mobile: string | null,
date: string,
time: string,
isToday: boolean,
isYesterday: boolean,
isThisYear: boolean,
print: App.DataTransferObjects.Output.PrintStatusData,
edit: App.DataTransferObjects.Output.EntryEditAccessData | null,
};
export type SearchResultsData = {
entries: App.DataTransferObjects.Output.SearchResultData[],
total: number,
};
export type WaitingEntryData = {
id: number,
name: string,
info: string | null,
date: string,
time: string,
isToday: boolean,
isYesterday: boolean,
isThisYear: boolean,
mobileEnding: string | null,
photosExpected: number,
photoNumbers: string[],
edit: App.DataTransferObjects.Output.EntryEditAccessData | null,
};
export type WaitingFiltersData = {
search: string | null,
sort: App.Enums.SortOrder,
};
}
}
namespace Enums {
export type ActivityFilterError = 'range' | 'invalid';
export type ActivityGroup = 'entry_created' | 'photo_number_added' | 'photo_number_corrected' | 'entry_edited' | 'marked_printed' | 'set_not_printed' | 'settings_changed' | 'log_in_and_out' | 'failed_login' | 'account_locked' | 'backup_failed' | 'accounts' | 'roles_and_permissions';
export type ActivitySubjectLabel = 'photo_number_prefixes' | 'google_drive_upload' | 'backup_copy';
export type BackupStatus = 'success' | 'failed';
export type BroadcastChannel = 'entries' | 'accounts' | 'settings' | 'backup-status' | 'history' | 'roles';
export type CaptionMode = 'same' | 'different';
export type EntryEditWindow = 'any_time' | 'open' | 'own_numbers' | 'closed' | 'numbers_only';
export type Locale = 'ar' | 'en';
export type LoginMethod = 'pin' | 'password';
export type Permission = 'entries.create' | 'photo_numbers.add' | 'photo_numbers.correct_own_recent' | 'photo_numbers.correct_any' | 'entries.search' | 'entries.see_mobile' | 'entries.mark_printed' | 'entries.edit_recent' | 'entries.edit_any' | 'reports.printing.view' | 'settings.manage' | 'accounts.staff.manage' | 'accounts.owner.create' | 'accounts.client.create' | 'accounts.owner.status' | 'own_account.login_method' | 'own_account.profile' | 'roles.manage' | 'roles.assign' | 'system.core' | 'system.monitoring' | 'activity_log.view' | 'backups.status' | 'tablet.log_in';
export type PermissionGroup = 'daily_work' | 'management' | 'own_account';
export type PrintAction = 'printed' | 'unprinted';
export type PrintReportPeriod = 'today' | 'yesterday' | 'last_7_days' | 'day' | 'range';
export type PrintStatus = 'not_printed' | 'printed';
export type Role = 'super_admin' | 'studio_owner' | 'staff' | 'client';
export type Screen = 'entries.create' | 'entries.waiting' | 'entries.ready' | 'search.index' | 'reports.printing' | 'activity.index' | 'photo-number-prefixes.index' | 'accounts.index' | 'roles.index';
export type SearchPeriod = 'today' | 'yesterday' | 'last_24_hours' | 'last_7_days';
export type SearchStatus = 'not_printed' | 'printed' | 'waiting';
export type SortOrder = 'newest' | 'oldest';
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
