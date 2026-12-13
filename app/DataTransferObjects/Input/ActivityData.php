<?php

namespace App\DataTransferObjects\Input;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Spatie\LaravelData\Data;

/**
 * One action to record in the activity history (TDR-011). Built by services
 * (and auth / backup listeners), which live inside the service layer, so it
 * may carry models.
 */
class ActivityData extends Data
{
    /**
     * @param  string  $action  What happened, e.g. `photo_number_prefix.created`.
     * @param  User|null  $causer  Who did it; null means the logged-in user, if any.
     * @param  Model|null  $subject  What it was done to.
     * @param  array<string, mixed>  $old  Values before the change.
     * @param  array<string, mixed>  $new  Values after the change.
     */
    public function __construct(
        public string $action,
        public ?User $causer = null,
        public ?Model $subject = null,
        public array $old = [],
        public array $new = [],
    ) {}
}
