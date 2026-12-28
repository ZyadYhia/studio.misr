<?php

namespace App\Http\Requests\PrintStatus;

use App\DataTransferObjects\Input\ChangePrintStatusesData;
use App\DataTransferObjects\Input\EntryToChangeData;
use App\Enums\PrintStatus;
use App\Models\Entry;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Marks several entries printed or sets photos of several entries back
 * (PRD 02 D2-51). Setting back names the photos of each entry; marking covers
 * every photo not printed yet.
 */
class ChangePrintStatusesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('markPrinted', Entry::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(PrintStatus::class)],
            'entries' => ['required', 'array', 'list'],
            'entries.*' => ['required', 'array'],
            'entries.*.id' => ['required', 'integer', 'distinct'],
            'entries.*.version' => ['required', 'integer'],
            'entries.*.photo_numbers' => ['required_if:status,'.PrintStatus::NotPrinted->value, 'array', 'list'],
            'entries.*.photo_numbers.*' => ['required', 'integer'],
        ];
    }

    public function toData(): ChangePrintStatusesData
    {
        $user = $this->user();
        $status = $this->enum('status', PrintStatus::class);

        if (! $user instanceof User || $status === null) {
            throw new AuthorizationException;
        }

        /** @var list<array{id: int|string, version: int|string, photo_numbers?: list<int|string>}> $entries */
        $entries = $this->validated('entries');

        return new ChangePrintStatusesData(
            status: $status,
            entries: array_map(
                fn (array $entry): EntryToChangeData => new EntryToChangeData(
                    id: (int) $entry['id'],
                    version: (int) $entry['version'],
                    photoNumbers: array_map(intval(...), $entry['photo_numbers'] ?? []),
                ),
                $entries,
            ),
            changedBy: $user->id,
        );
    }
}
