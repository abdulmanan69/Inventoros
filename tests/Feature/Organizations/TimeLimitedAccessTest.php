<?php

declare(strict_types=1);

namespace Tests\Feature\Organizations;

use App\Models\Auth\Organization;
use App\Models\User;
use App\Services\Organizations\OrganizationInvitationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Tests\Feature\Organizations\Concerns\BuildsOrganizations;
use Tests\TestCase;

/**
 * An invitation can give a new account access for a set number of days, for
 * example a two-day demo. After that the account cannot sign in, its session
 * ends and its API tokens stop working.
 */
final class TimeLimitedAccessTest extends TestCase
{
    use BuildsOrganizations, RefreshDatabase;

    private const PASSWORD = 'Str0ng-Pass!word1';

    private Organization $acme;

    private User $admin;

    private OrganizationInvitationService $invitations;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
        $this->acme = $this->organization('Acme');
        $this->admin = $this->homeUser($this->acme, 'admin', 'Alice');
        $this->invitations = app(OrganizationInvitationService::class);
    }

    private function demoAccount(int $days = 2): User
    {
        $invitation = $this->invitations->invite($this->admin, 'demo@y.test', null, 'member', [], null, $days);

        return $this->invitations->acceptAsNew($invitation, 'Dee', self::PASSWORD)->fresh();
    }

    public function test_the_access_period_starts_when_the_invitation_is_accepted(): void
    {
        $this->freezeTime();
        $invitation = $this->invitations->invite($this->admin, 'demo@y.test', null, 'member', [], null, 2);
        $this->travel(3)->days();

        $user = $this->invitations->acceptAsNew($invitation, 'Dee', self::PASSWORD)->fresh();

        $this->assertSame(now()->addDays(2)->timestamp, $user->access_expires_at->timestamp);
        $this->assertFalse($user->accessHasEnded());
    }

    public function test_an_invitation_without_access_days_creates_an_account_without_an_end(): void
    {
        $invitation = $this->invitations->invite($this->admin, 'x@y.test', null, 'member');

        $user = $this->invitations->acceptAsNew($invitation, 'Xan', self::PASSWORD)->fresh();

        $this->assertNull($user->access_expires_at);
        $this->assertFalse($user->accessHasEnded());
    }

    public function test_the_account_signs_in_during_its_period_and_is_refused_after_it(): void
    {
        $user = $this->demoAccount();

        $this->post('/login', ['email' => $user->email, 'password' => self::PASSWORD])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($user);
        $this->post('/logout');

        $this->travel(2)->days();
        $this->travel(1)->minutes();
        $this->post('/login', ['email' => $user->email, 'password' => self::PASSWORD])
            ->assertSessionHasErrors(['email' => __('Your access period has ended.')]);
        $this->assertGuest();
    }

    public function test_a_wrong_password_for_an_ended_account_gets_the_usual_answer(): void
    {
        $user = $this->demoAccount();
        $this->travel(3)->days();

        $this->post('/login', ['email' => $user->email, 'password' => 'wrong-password'])
            ->assertSessionHasErrors(['email' => trans('auth.failed')]);
    }

    public function test_a_session_still_open_when_the_period_ends_is_signed_out(): void
    {
        $user = $this->demoAccount();
        $this->actingAs($user)->get(route('dashboard'))->assertOk();
        $this->travel(3)->days();

        $this->actingAs($user)->get(route('dashboard'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors(['email' => __('Your access period has ended.')]);
        $this->assertGuest('web');
    }

    public function test_api_tokens_stop_working_and_none_are_issued_after_the_period(): void
    {
        $user = $this->demoAccount();
        $token = $user->createToken('phone')->plainTextToken;
        $this->withToken($token)->getJson('/api/v1/user')->assertOk();

        $this->travel(3)->days();
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/v1/user')
            ->assertStatus(401)->assertJsonPath('message', __('Your access period has ended.'));
        $this->withoutToken()->postJson('/api/v1/login', ['email' => $user->email, 'password' => self::PASSWORD])
            ->assertStatus(422)->assertJsonValidationErrors(['email']);
    }

    public function test_time_limited_access_is_refused_for_an_address_that_has_an_account(): void
    {
        $this->homeUser($this->organization('Other'), 'member', 'Gus')->update(['email' => 'gus@y.test']);

        $this->expectException(ValidationException::class);
        $this->invitations->invite($this->admin, 'gus@y.test', null, 'member', [], null, 2);
    }

    public function test_the_members_screen_sends_a_time_limited_invitation(): void
    {
        $this->actingAs($this->admin)->post(route('organization.invitations.store'), [
            'email' => 'demo@y.test', 'role' => 'member', 'access_days' => 2,
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('organization_invitations', ['email' => 'demo@y.test', 'access_days' => 2]);
    }

    public function test_the_members_screen_rejects_an_access_period_out_of_range(): void
    {
        $this->actingAs($this->admin)->post(route('organization.invitations.store'), [
            'email' => 'demo@y.test', 'role' => 'member', 'access_days' => 0,
        ])->assertSessionHasErrors('access_days');
    }
}
