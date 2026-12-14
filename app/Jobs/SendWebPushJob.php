<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Notifications\Models\PushSubscription;
use App\Domains\Notifications\Services\WebPushService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;

/**
 * Wake the devices of the user a notification was written for. Sent from
 * the queue so the request that caused the notification is not kept
 * waiting on a push service.
 */
final class SendWebPushJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $tries = 2;

    public int $timeout = 60;

    public function __construct(public int $notificationId) {}

    public function handle(WebPushService $push): void
    {
        $notification = Notification::query()->find($this->notificationId);
        // Already read in the app: nothing left to announce.
        if ($notification === null || $notification->read_at !== null) {
            return;
        }

        $urgent = in_array($notification->priority, ['high', 'urgent'], true);
        PushSubscription::query()->where('user_id', $notification->user_id)->get()
            ->each(fn (PushSubscription $subscription) => $push->wake($subscription, $urgent));
    }
}
