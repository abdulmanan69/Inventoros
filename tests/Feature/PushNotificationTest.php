<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Notifications\Models\PushSubscription;
use App\Domains\Notifications\Services\WebPushService;
use App\Jobs\SendWebPushJob;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * Push notifications to a user's own phone or browser.
 */
final class PushNotificationTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    private const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc123';

    private $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
        $this->admin = $this->makeStaff($this->makeOrganization('Corner Shop'), 'admin@example.test');
        $this->actingAs($this->admin);
    }

    private function notify(array $attributes = []): Notification
    {
        return Notification::create($attributes + [
            'organization_id' => $this->admin->organization_id,
            'user_id' => $this->admin->id,
            'type' => 'order_created',
            'title' => 'New Order Created',
            'message' => 'Order #ORD-1 for City Clinic (3 item(s), PKR 30.00). Created by Sara.',
            'action_url' => '/orders/1',
            'priority' => 'normal',
        ]);
    }

    public function test_a_device_subscribes_once_and_only_to_a_known_push_service(): void
    {
        $key = $this->getJson('/push/key')->assertOk()->json('key');
        // An uncompressed P-256 point: 65 bytes, base64url.
        $this->assertSame(65, strlen((string) base64_decode(strtr($key, '-_', '+/'))));

        // The server never calls an address that is not a push service.
        foreach (['https://example.com/hook', 'http://fcm.googleapis.com/fcm/send/x', 'https://fcm.googleapis.com.evil.test/x', 'https://127.0.0.1/x'] as $bad) {
            $this->postJson('/push/subscribe', ['endpoint' => $bad])->assertStatus(422);
        }
        $this->assertSame(0, PushSubscription::count());

        $this->postJson('/push/subscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->postJson('/push/subscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->assertSame(1, PushSubscription::where('user_id', $this->admin->id)->count());

        // Whoever signs in on the device next takes it over.
        $other = $this->makeStaff($this->admin->organization, 'other@example.test');
        $this->actingAs($other)->postJson('/push/subscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->assertSame(1, PushSubscription::count());
        $this->assertSame($other->id, (int) PushSubscription::value('user_id'));

        // Only the owner can take it off.
        $this->actingAs($this->admin)->postJson('/push/unsubscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->assertSame(1, PushSubscription::count());
        $this->actingAs($other)->postJson('/push/unsubscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->assertSame(0, PushSubscription::count());
    }

    public function test_a_notification_wakes_only_a_user_with_a_device(): void
    {
        Queue::fake();

        $this->notify();
        Queue::assertNothingPushed();

        $this->postJson('/push/subscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $notification = $this->notify();
        Queue::assertPushed(SendWebPushJob::class, fn (SendWebPushJob $job) => $job->notificationId === (int) $notification->id);
    }

    public function test_the_worker_is_given_the_newest_unread_notification(): void
    {
        $this->getJson('/push/latest')->assertOk()->assertExactJson(['count' => 0]);

        $this->notify(['title' => 'Older']);
        $newest = $this->notify(['title' => 'Payment received: PKR 2,200.00']);
        $this->notify(['title' => 'Read already', 'read_at' => now()]);

        $this->getJson('/push/latest')->assertOk()
            ->assertJsonPath('id', $newest->id)
            ->assertJsonPath('title', 'Payment received: PKR 2,200.00')
            ->assertJsonPath('url', '/orders/1')
            ->assertJsonPath('count', 2);

        // Another user's notifications are never handed out.
        $other = $this->makeStaff($this->admin->organization, 'other@example.test');
        $this->actingAs($other)->getJson('/push/latest')->assertOk()->assertExactJson(['count' => 0]);
    }

    public function test_a_push_is_signed_carries_no_text_and_a_dead_device_is_forgotten(): void
    {
        Http::fake([
            'fcm.googleapis.com/fcm/send/abc123' => Http::response('', 201),
            'fcm.googleapis.com/fcm/send/gone' => Http::response('', 410),
        ]);
        $this->postJson('/push/subscribe', ['endpoint' => self::ENDPOINT])->assertOk();
        $this->postJson('/push/subscribe', ['endpoint' => 'https://fcm.googleapis.com/fcm/send/gone'])->assertOk();

        $notification = $this->notify(['priority' => 'high']);
        (new SendWebPushJob((int) $notification->id))->handle(app(WebPushService::class));

        Http::assertSent(function ($request) {
            if ($request->url() !== self::ENDPOINT) {
                return false;
            }
            $token = explode('.', (string) preg_replace('/^vapid t=([^,]+),.*$/', '$1', $request->header('Authorization')[0]));
            $claims = json_decode((string) base64_decode(strtr($token[1] ?? '', '-_', '+/')), true);

            return count($token) === 3
                && strlen((string) base64_decode(strtr($token[2], '-_', '+/'))) === 64
                && ($claims['aud'] ?? null) === 'https://fcm.googleapis.com'
                && $request->body() === ''
                && $request->header('Urgency')[0] === 'high';
        });
        // The device that is gone was dropped; the live one is kept.
        $this->assertSame([self::ENDPOINT], PushSubscription::pluck('endpoint')->all());

        // Read in the app before the job ran: nothing is sent.
        Http::fake();
        $read = $this->notify(['read_at' => now()]);
        (new SendWebPushJob((int) $read->id))->handle(app(WebPushService::class));
        Http::assertNothingSent();
    }
}
