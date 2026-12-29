<?php

namespace App\Http\Requests\Entries\Concerns;

use App\DataTransferObjects\Input\EntryEditorData;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;

/**
 * What the logged-in user's permissions let them change on a saved entry, for
 * the edit screen and the lists that lead to it (PRD 02 D2-59 a, i).
 */
trait DescribesEntryEditor
{
    public function editor(): EntryEditorData
    {
        $user = $this->user();

        if (! $user instanceof User) {
            throw new AuthorizationException;
        }

        $editsAny = $user->can('editAny', Entry::class);

        return new EntryEditorData(
            userId: $user->id,
            editsRecent: $user->can('editRecent', Entry::class),
            editsAny: $editsAny,
            correctsOwnRecent: $user->can('correctOwnRecent', PhotoNumber::class),
            correctsAny: $user->can('correctAny', PhotoNumber::class),
            addsNumbers: $user->can('create', PhotoNumber::class),
            changesPrintStatus: $editsAny && $user->can('markPrinted', Entry::class),
            seesMobile: $user->can('seeMobile', Entry::class),
        );
    }
}
