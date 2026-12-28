<?php

namespace App\Http\Requests\PrintStatus;

use App\DataTransferObjects\Input\ChangePrintStatusData;
use App\Models\Entry;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Sets which photos of an entry are printed (PRD 02 D2-9, D2-32, D2-53).
 * Whether the entry may change is checked by the service, inside its
 * transaction (D2-37, D2-42).
 */
class ChangePrintStatusRequest extends FormRequest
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
            'version' => ['required', 'integer'],
            // Empty sets every photo back.
            'printed' => ['present', 'array', 'list'],
            'printed.*' => ['required', 'integer'],
        ];
    }

    public function toData(): ChangePrintStatusData
    {
        $user = $this->user();
        $entry = $this->route('entry');

        if (! $user instanceof User || ! $entry instanceof Entry) {
            throw new AuthorizationException;
        }

        /** @var list<int|string> $printed */
        $printed = $this->validated('printed');

        return new ChangePrintStatusData(
            entryId: $entry->id,
            version: $this->integer('version'),
            printed: array_map(intval(...), $printed),
            changedBy: $user->id,
        );
    }
}
