import { execFileSync } from 'node:child_process';

/**
 * Accounts are never deleted in the app (PRD 03 D3-11), so the accounts made
 * by the tests (`e2e-…`) are removed here, after the whole run, together with
 * their sessions, roles and activity rows (TDR-014). The roles the tests
 * create (`e2e-role-…`, T-017) go too, with their activity rows, once no
 * account has them; so do the rows of a role a test removed itself (T-033).
 * The customer entries the tests save (name «تجربة آلية …», T-010) go with
 * their photo numbers, print events (T-012) and activity rows.
 * It runs `php artisan` in this project, so it cleans the database the
 * project's `.env` points at.
 */
export default function globalTeardown(): void {
    const code = `
        $users = App\\Models\\User::query()->where('username', 'like', 'e2e-%')->get();
        $type = (new App\\Models\\User())->getMorphClass();
        $ids = $users->modelKeys();
        Spatie\\Activitylog\\Models\\Activity::query()
            ->where(fn ($q) => $q->where('subject_type', $type)->whereIn('subject_id', $ids))
            ->orWhere(fn ($q) => $q->where('causer_type', $type)->whereIn('causer_id', $ids))
            ->delete();
        Illuminate\\Support\\Facades\\DB::table('sessions')->whereIn('user_id', $ids)->delete();
        $users->each->delete();
        $roles = Spatie\\Permission\\Models\\Role::query()->where('name', 'like', 'e2e-role-%')->get();
        $roleType = (new Spatie\\Permission\\Models\\Role())->getMorphClass();
        Spatie\\Activitylog\\Models\\Activity::query()
            ->where('subject_type', $roleType)
            ->where(fn ($q) => $q->whereIn('subject_id', $roles->modelKeys())->orWhere('attribute_changes', 'like', '%"name":"e2e-role-%'))
            ->delete();
        $roles->each->delete();
        $entries = App\\Models\\Entry::query()->where('name', 'like', 'تجربة آلية%')->get();
        Spatie\\Activitylog\\Models\\Activity::query()
            ->where('subject_type', (new App\\Models\\Entry())->getMorphClass())
            ->whereIn('subject_id', $entries->modelKeys())
            ->delete();
        $photos = App\\Models\\PhotoNumber::query()->whereIn('entry_id', $entries->modelKeys());
        App\\Models\\PrintEvent::query()->whereIn('photo_number_id', $photos->pluck('id'))->delete();
        $photos->delete();
        $entries->each->delete();
        app(Spatie\\Permission\\PermissionRegistrar::class)->forgetCachedPermissions();
    `;

    execFileSync('php', ['artisan', 'tinker', '--execute', code], {
        stdio: 'inherit',
    });
}
