<?php

namespace App\Models;

use App\Enums\Locale;
use App\Enums\Theme;
use Carbon\CarbonImmutable;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Activitylog\Models\Concerns\CausesActivity;
use Spatie\Permission\Traits\HasRoles;

/**
 * An account: super admin, owner, staff or the "عميل" tablet account
 * (schema.md `users`). Accounts are disabled, never deleted (PRD 03 D3-11).
 *
 * @property int $id
 * @property string $name
 * @property string $username
 * @property string|null $pin
 * @property string|null $password
 * @property Locale $locale
 * @property Theme|null $theme
 * @property bool $is_active
 * @property int $failed_login_attempts
 * @property CarbonImmutable|null $locked_until
 * @property-read int|null $printed_count Photos marked printed, when the printing report counts them.
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['name', 'username', 'pin', 'password', 'locale', 'theme', 'is_active'])]
#[Hidden(['pin', 'password'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use CausesActivity, HasFactory, HasRoles;

    /**
     * There is no "remember me" token column (schema.md `users`).
     */
    public function getRememberTokenName(): string
    {
        return '';
    }

    /**
     * Entries this user created (staff, or "عميل" for tablet entries).
     *
     * @return HasMany<Entry, $this>
     */
    public function entries(): HasMany
    {
        return $this->hasMany(Entry::class, 'created_by');
    }

    /**
     * Photo numbers this user added.
     *
     * @return HasMany<PhotoNumber, $this>
     */
    public function photoNumbers(): HasMany
    {
        return $this->hasMany(PhotoNumber::class, 'assigned_by');
    }

    /**
     * "Printed" / "not printed" actions this user did.
     *
     * @return HasMany<PrintEvent, $this>
     */
    public function printEvents(): HasMany
    {
        return $this->hasMany(PrintEvent::class);
    }

    /**
     * This user's logged-in sessions.
     *
     * @return HasMany<Session, $this>
     */
    public function sessions(): HasMany
    {
        return $this->hasMany(Session::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'pin' => 'hashed',
            'password' => 'hashed',
            'locale' => Locale::class,
            'theme' => Theme::class,
            'is_active' => 'boolean',
            'failed_login_attempts' => 'integer',
            'locked_until' => 'datetime',
        ];
    }
}
