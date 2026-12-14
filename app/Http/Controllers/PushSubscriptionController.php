<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Notifications\Models\PushSubscription;
use App\Domains\Notifications\Services\WebPushService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Push notifications for the signed-in user's own devices.
 */
class PushSubscriptionController extends Controller
{
    /** Most devices one user may keep; the oldest gives way. */
    private const MOST = 10;

    public function __construct(private readonly WebPushService $push) {}

    /** The key a browser needs to subscribe. */
    public function key(): JsonResponse
    {
        return response()->json(['key' => $this->push->publicKey()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(['endpoint' => 'required|string|max:2000']);
        if (! $this->push->accepts($data['endpoint'])) {
            throw ValidationException::withMessages(['endpoint' => __('This browser\'s push service is not supported.')]);
        }

        $user = $request->user();
        // A device belongs to whoever signed in on it last.
        PushSubscription::query()->updateOrCreate(
            ['endpoint_hash' => hash('sha256', $data['endpoint'])],
            ['user_id' => $user->id, 'endpoint' => $data['endpoint'], 'user_agent' => mb_substr((string) $request->userAgent(), 0, 255)],
        );

        $keep = PushSubscription::query()->where('user_id', $user->id)->orderByDesc('updated_at')->orderByDesc('id')->limit(self::MOST)->pluck('id');
        PushSubscription::query()->where('user_id', $user->id)->whereNotIn('id', $keep)->delete();

        return response()->json(['ok' => true]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $data = $request->validate(['endpoint' => 'required|string|max:2000']);
        PushSubscription::query()->where('user_id', $request->user()->id)
            ->where('endpoint_hash', hash('sha256', $data['endpoint']))->delete();

        return response()->json(['ok' => true]);
    }

    /**
     * What the service worker shows when a push wakes it: the user's newest
     * unread notification, and how many are unread in all.
     */
    public function latest(Request $request): JsonResponse
    {
        $unread = Notification::query()->where('user_id', $request->user()->id)->whereNull('read_at');
        $count = (clone $unread)->count();
        $latest = $unread->orderByDesc('id')->first();

        return response()->json($latest === null ? ['count' => 0] : [
            'id' => $latest->id,
            'title' => $latest->title,
            'body' => $latest->message,
            'url' => $latest->action_url ?: route('notifications.index'),
            'count' => $count,
        ])->header('Cache-Control', 'no-store');
    }
}
