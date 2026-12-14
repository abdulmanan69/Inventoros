<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Organizations\Models\User;
use App\Domains\Organizations\Services\ActiveOrganization;
use Illuminate\Support\Facades\DB;

/**
 * Bell notifications for dispatch: the rider hears about their runs, the
 * office hears about what went wrong on the road. Written after the
 * surrounding transaction commits, and never allowed to fail the action
 * that caused them.
 */
final class Notify
{
    /** The rider's own user, when the rider has a login. */
    public static function rider(int $organizationId, int $riderId, string $type, string $title, string $message, int $runId, ?int $except = null, string $priority = 'normal'): void
    {
        $userId = DB::table('dsp_riders')->where('organization_id', $organizationId)->where('id', $riderId)->value('user_id');
        if ($userId === null) {
            return;
        }
        self::later(function () use ($organizationId, $userId, $type, $title, $message, $runId, $except, $priority) {
            $user = app(ActiveOrganization::class)->userIn((int) $userId, $organizationId);
            self::write($organizationId, $user ? [$user] : [], $type, $title, $message, $runId, $except, $priority);
        });
    }

    /** Everyone who manages dispatch in the organization. */
    public static function office(int $organizationId, string $type, string $title, string $message, int $runId, ?int $except = null, string $priority = 'normal'): void
    {
        self::later(function () use ($organizationId, $type, $title, $message, $runId, $except, $priority) {
            $users = app(ActiveOrganization::class)->membersIn($organizationId, 'dispatch.manage');
            self::write($organizationId, $users, $type, $title, $message, $runId, $except, $priority);
        });
    }

    private static function later(callable $work): void
    {
        DB::afterCommit(function () use ($work) {
            try {
                $work();
            } catch (\Throwable $e) {
                report($e);
            }
        });
    }

    /** @param  iterable<User>  $users */
    private static function write(int $organizationId, iterable $users, string $type, string $title, string $message, int $runId, ?int $except, string $priority): void
    {
        foreach ($users as $user) {
            // Nobody is told about what they just did themselves.
            if ((int) $user->id === $except || ! (($user->notification_preferences ?? [])['system_notifications'] ?? true)) {
                continue;
            }
            Notification::create([
                'organization_id' => $organizationId,
                'user_id' => $user->id,
                'type' => $type,
                'title' => mb_substr($title, 0, 250),
                'message' => mb_substr($message, 0, 1000),
                'data' => ['run_id' => $runId],
                'action_url' => "/p/dispatch#run/{$runId}",
                'priority' => $priority,
            ]);
        }
    }
}
