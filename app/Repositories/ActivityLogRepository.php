<?php

namespace App\Repositories;

use App\Contracts\Repositories\ActivityLogRepositoryContract;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;
use Spatie\Activitylog\Models\Activity;

class ActivityLogRepository implements ActivityLogRepositoryContract
{
    public function create(
        string $action,
        ?User $causer,
        ?Model $subject,
        array $properties,
        array $old,
        array $new,
    ): Activity {
        $logger = activity()
            ->event($action)
            ->causedBy($causer)
            ->withProperties($properties);

        if ($subject !== null) {
            $logger->performedOn($subject);
        }

        if ($old !== [] || $new !== []) {
            $logger->withChanges(['old' => $old, 'attributes' => $new]);
        }

        $activity = $logger->log($action);

        if (! $activity instanceof Activity) {
            throw new RuntimeException("The activity [{$action}] was not recorded: activity logging is turned off.");
        }

        return $activity;
    }
}
