<?php

namespace App\Services;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Contracts\Repositories\EntryRepositoryContract;
use App\Contracts\Repositories\UserRepositoryContract;
use App\Contracts\Services\ActivityHistoryServiceContract;
use App\DataTransferObjects\Input\ActivityFilterData;
use App\DataTransferObjects\Output\ActivityChangeData;
use App\DataTransferObjects\Output\ActivityEntryData;
use App\DataTransferObjects\Output\ActivityPageData;
use App\DataTransferObjects\Output\ActivityRowData;
use App\DataTransferObjects\Output\ActivityUserData;
use App\Enums\ActivityGroup;
use App\Enums\ActivitySubjectLabel;
use App\Enums\SortOrder;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\PhotoNumberPrefix;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Config;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Role;

/**
 * The activity history screen's data. Days are Cairo days, turned into UTC
 * moments for the query; times are shown in Cairo time (architecture.md §5).
 */
class ActivityHistoryService implements ActivityHistoryServiceContract
{
    public const int PER_PAGE = 50;

    public function __construct(
        private readonly ActivityLogRepositoryContract $activities,
        private readonly UserRepositoryContract $users,
        private readonly EntryRepositoryContract $entries,
    ) {}

    public function page(ActivityFilterData $filters): ActivityPageData
    {
        $page = $this->activities->page(
            causerId: $filters->userId,
            withoutCauser: $filters->systemOnly,
            actions: $filters->group?->actions(),
            fromUtc: $filters->from?->setTimezone($this->timezone())->startOfDay()->utc(),
            toUtc: $filters->to?->setTimezone($this->timezone())->endOfDay()->utc(),
            photoNumber: $filters->photoNumber,
            entryId: $filters->entryId,
            newestFirst: $filters->sort === SortOrder::NewestFirst,
            perPage: self::PER_PAGE,
            page: $filters->page,
        );

        $today = CarbonImmutable::now($this->timezone())->toDateString();

        return new ActivityPageData(
            rows: array_values(array_map(
                fn (Activity $activity): ActivityRowData => $this->row($activity, $today, $filters->seesMobile),
                $page->items(),
            )),
            page: $page->currentPage(),
            from: $page->firstItem() ?? 0,
            to: $page->lastItem() ?? 0,
            total: $page->total(),
            hasPrevious: $page->currentPage() > 1,
            hasNext: $page->hasMorePages(),
        );
    }

    public function users(bool $withSuperAdmins): array
    {
        return array_values($this->users->accounts($withSuperAdmins)
            ->sortBy('name')
            ->map(fn (User $user): ActivityUserData => new ActivityUserData($user->id, $user->name))
            ->all());
    }

    public function entry(int $entryId): ?ActivityEntryData
    {
        $entry = $this->entries->findWithPhotoNumbers($entryId);

        return $entry === null ? null : new ActivityEntryData(
            id: $entry->id,
            name: $entry->name,
            photoNumbers: $this->photoNumbers($entry),
        );
    }

    private function row(Activity $activity, string $today, bool $seesMobile): ActivityRowData
    {
        $at = CarbonImmutable::instance($activity->created_at ?? CarbonImmutable::now())->setTimezone($this->timezone());
        $causer = $activity->causer;
        $subject = $activity->subject;
        $action = (string) $activity->event;

        return new ActivityRowData(
            id: (int) $activity->id,
            action: $action,
            group: ActivityGroup::forAction($action),
            date: $at->toDateString(),
            time: $at->format('H:i'),
            isToday: $at->toDateString() === $today,
            userName: $causer instanceof User ? $causer->name : null,
            role: $this->stringProperty($activity, 'role'),
            account: $this->stringProperty($activity, 'account'),
            ip: $this->stringProperty($activity, 'ip'),
            userAgent: $this->stringProperty($activity, 'user_agent'),
            subjectName: match (true) {
                $subject instanceof Entry, $subject instanceof User => $subject->name,
                $action === 'auth.login_failed' && $subject === null => $this->stringValue($this->changes($activity, 'attributes')['username'] ?? null),
                default => null,
            },
            subjectRole: $this->subjectRole($activity),
            subjectLabel: $this->subjectLabel($activity, $action),
            photoNumbers: $subject instanceof Entry ? $this->photoNumbers($subject) : [],
            changes: $this->changeList($activity, $seesMobile),
        );
    }

    /**
     * A role row's subject: the role's name, or for a deleted role the name
     * kept in the row's values (PRD 03 D3-53, T-017).
     */
    private function subjectRole(Activity $activity): ?string
    {
        if ($activity->subject_type !== (new Role)->getMorphClass()) {
            return null;
        }

        $subject = $activity->subject;

        return $subject instanceof Role
            ? $subject->name
            : $this->stringValue($this->changes($activity, 'old')['name'] ?? $this->changes($activity, 'attributes')['name'] ?? null);
    }

    private function subjectLabel(Activity $activity, string $action): ?ActivitySubjectLabel
    {
        return match (true) {
            $activity->subject_type === (new PhotoNumberPrefix)->getMorphClass() => ActivitySubjectLabel::PhotoNumberPrefixes,
            $action === 'backup.upload_failed' => ActivitySubjectLabel::GoogleDriveUpload,
            $action === 'backup.failed' => ActivitySubjectLabel::BackupCopy,
            default => null,
        };
    }

    /**
     * @return list<string>
     */
    private function photoNumbers(Entry $entry): array
    {
        return array_values($entry->photoNumbers
            ->sortBy('id')
            ->map(fn (PhotoNumber $number): string => $number->full_number)
            ->all());
    }

    /**
     * Every field in the old or new values, old first (PRD 03 D3-53). A mobile
     * goes without its values to a viewer who may not see it (D3-61).
     *
     * @return list<ActivityChangeData>
     */
    private function changeList(Activity $activity, bool $seesMobile): array
    {
        $old = $this->changes($activity, 'old');
        $new = $this->changes($activity, 'attributes');

        return array_map(
            function (string $field) use ($old, $new, $seesMobile): ActivityChangeData {
                $hidden = $field === 'mobile' && ! $seesMobile;

                return new ActivityChangeData(
                    field: $field,
                    old: $hidden ? null : $this->fieldValue($field, $old[$field] ?? null),
                    new: $hidden ? null : $this->fieldValue($field, $new[$field] ?? null),
                    hidden: $hidden,
                );
            },
            array_values(array_unique([...array_keys($old), ...array_keys($new)])),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function changes(Activity $activity, string $side): array
    {
        $changes = $activity->attribute_changes;
        $values = $changes instanceof Collection ? $changes->get($side) : null;

        if (! is_array($values)) {
            return [];
        }

        $fields = [];

        foreach ($values as $field => $value) {
            $fields[(string) $field] = $value;
        }

        return $fields;
    }

    private function stringProperty(Activity $activity, string $name): ?string
    {
        $value = $activity->getProperty($name);

        return is_string($value) && $value !== '' ? $value : null;
    }

    /**
     * A stored moment (the lock's end) is shown in Cairo time like every
     * other time (architecture.md §5, PRD 03 D3-53); the rest as stored.
     */
    private function fieldValue(string $field, mixed $value): ?string
    {
        if ($field === 'locked_until' && is_string($value)) {
            return CarbonImmutable::parse($value)->setTimezone($this->timezone())->format('Y-m-d H:i');
        }

        return $this->stringValue($value);
    }

    private function stringValue(mixed $value): ?string
    {
        return match (true) {
            $value === null => null,
            is_bool($value) => $value ? 'true' : 'false',
            is_string($value) => $value,
            is_int($value), is_float($value) => (string) $value,
            $value instanceof CarbonInterface => $value->toIso8601String(),
            default => json_encode($value, JSON_UNESCAPED_UNICODE) ?: null,
        };
    }

    /** Cairo: every time shown and every day counted (config/app.php display_timezone). */
    private function timezone(): string
    {
        return Config::string('app.display_timezone');
    }
}
