<?php

declare(strict_types=1);

namespace Tests\Feature\Portal;

use App\Enums\SecurityEvent;
use App\Models\ActivityLog;
use App\Models\CustomerContact;
use App\Services\Portal\PortalInvitationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PortalSetPasswordTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
    }

    public function test_staff_set_a_password_and_the_contact_can_sign_in(): void
    {
        $org = $this->makeOrganization('Acme Wholesale');
        $staff = $this->makeStaffWithPermissions($org, 'rep@example.test', ['view_customers', 'edit_customers']);
        $customer = $this->makeCustomer($org, 'Buyer Ltd');
        $contact = $this->invite($staff, $customer);
        $inviteUrl = app(PortalInvitationService::class)->acceptUrl($contact);

        $this->actingAs($staff)
            ->put(route('customers.contacts.password', [$customer, $contact]), [
                'password' => 'a-strong-password-1',
                'password_confirmation' => 'a-strong-password-1',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $contact->refresh();
        $this->assertSame(CustomerContact::STATUS_ACTIVE, $contact->status());
        $this->assertNotNull($contact->activated_at);
        $this->assertSame(1, ActivityLog::where('action', SecurityEvent::PORTAL_PASSWORD_SET->value)->count());

        // The emailed link no longer works once a password is set.
        $this->get($inviteUrl)->assertForbidden();

        $this->post($this->portalUrl($org, 'login'), [
            'email' => 'jane@buyer.test',
            'password' => 'a-strong-password-1',
        ])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($contact->fresh(), 'customer');
    }

    public function test_setting_a_password_restores_a_revoked_contact(): void
    {
        $org = $this->makeOrganization('Acme Wholesale');
        $staff = $this->makeStaff($org, 'admin@example.test');
        $customer = $this->makeCustomer($org, 'Buyer Ltd');
        $contact = $this->invite($staff, $customer);
        $this->actingAs($staff)->delete(route('customers.contacts.destroy', [$customer, $contact]));

        $this->actingAs($staff)
            ->put(route('customers.contacts.password', [$customer, $contact]), [
                'password' => 'a-strong-password-1',
                'password_confirmation' => 'a-strong-password-1',
            ])
            ->assertSessionHas('success');

        $this->assertSame(CustomerContact::STATUS_ACTIVE, $contact->fresh()->status());
    }

    public function test_password_must_be_confirmed(): void
    {
        $org = $this->makeOrganization('Acme Wholesale');
        $staff = $this->makeStaff($org, 'admin@example.test');
        $customer = $this->makeCustomer($org, 'Buyer Ltd');
        $contact = $this->invite($staff, $customer);

        $this->actingAs($staff)
            ->put(route('customers.contacts.password', [$customer, $contact]), [
                'password' => 'a-strong-password-1',
                'password_confirmation' => 'something-else-22',
            ])
            ->assertSessionHasErrors('password');

        $this->assertNull($contact->fresh()->password);
    }

    public function test_staff_without_edit_customers_cannot_set_a_password(): void
    {
        $org = $this->makeOrganization('Acme Wholesale');
        $admin = $this->makeStaff($org, 'admin@example.test');
        $viewer = $this->makeStaffWithPermissions($org, 'viewer@example.test', ['view_customers']);
        $customer = $this->makeCustomer($org, 'Buyer Ltd');
        $contact = $this->invite($admin, $customer);

        $this->actingAs($viewer)
            ->put(route('customers.contacts.password', [$customer, $contact]), [
                'password' => 'a-strong-password-1',
                'password_confirmation' => 'a-strong-password-1',
            ])
            ->assertForbidden();

        $this->assertNull($contact->fresh()->password);
    }

    public function test_staff_cannot_set_a_password_for_another_organizations_contact(): void
    {
        $orgA = $this->makeOrganization('Org A');
        $orgB = $this->makeOrganization('Org B');
        $staffA = $this->makeStaff($orgA, 'admin@a.test');
        $staffB = $this->makeStaff($orgB, 'admin@b.test');
        $customerB = $this->makeCustomer($orgB, 'Buyer B');
        $contactB = $this->invite($staffB, $customerB);

        $this->actingAs($staffA)
            ->put(route('customers.contacts.password', [$customerB, $contactB]), [
                'password' => 'a-strong-password-1',
                'password_confirmation' => 'a-strong-password-1',
            ])
            ->assertNotFound();

        $this->assertNull($contactB->fresh()->password);
    }

    private function invite($staff, $customer, string $email = 'jane@buyer.test'): CustomerContact
    {
        $this->actingAs($staff)
            ->post(route('customers.contacts.store', $customer), ['name' => 'Jane Buyer', 'email' => $email])
            ->assertSessionHasNoErrors();

        return CustomerContact::where('email', $email)->where('organization_id', $customer->organization_id)->firstOrFail();
    }
}
