<?php

namespace App\Http\Requests\Entries;

use App\Http\Requests\Entries\Concerns\DescribesEntryEditor;
use App\Models\Entry;
use App\Models\PhotoNumber;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Spatie\Activitylog\Models\Activity;

/**
 * Opens the edit screen: any permission to edit an entry or correct a photo
 * number (PRD 02 D2-59 a, b). `back` is the list it was opened from, with its
 * filters, so «رجوع» returns to it.
 */
class EditEntryRequest extends FormRequest
{
    use DescribesEntryEditor;

    public function authorize(): bool
    {
        return $this->user()?->can('edit', Entry::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    public function entryId(): int
    {
        $entry = $this->route('entry');

        if (! $entry instanceof Entry) {
            throw new AuthorizationException;
        }

        return $entry->id;
    }

    /**
     * Where «رجوع» goes: the search or the waiting list, and nowhere else,
     * whatever the address says. Without one, the first the user may open.
     */
    public function backUrl(): string
    {
        $search = route('search.index', absolute: false);
        $waiting = route('entries.waiting', absolute: false);
        $back = $this->query('back');

        if (is_string($back)) {
            [$path, $query] = [...explode('?', $back, 2), null];

            if (in_array($path, [$search, $waiting], true)) {
                return $query === null ? $path : $path.'?'.$query;
            }
        }

        return match (true) {
            $this->user()?->can('search', Entry::class) => $search,
            $this->user()?->can('create', PhotoNumber::class) => $waiting,
            default => route('home', absolute: false),
        };
    }

    /** The «السجل» link (PRD 03 D3-36). */
    public function canViewHistory(): bool
    {
        return $this->user()?->can('viewAny', Activity::class) ?? false;
    }
}
