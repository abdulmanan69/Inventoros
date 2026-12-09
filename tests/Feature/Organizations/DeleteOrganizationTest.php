<?php

declare(strict_types=1);

namespace Tests\Feature\Organizations;

use App\Models\Auth\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Organizations\Concerns\BuildsOrganizations;
use Tests\TestCase;

/**
 * Deleting an organization from the Organizations page: it is switched off
 * and soft-deleted, and only by an administrator of the installation who
 * also administers the organization and typed its name.
 */
final class DeleteOrganizationTest extends TestCase
{
    use BuildsOrganizations, RefreshDatabase;

    private Organization $home;

    private Organization $client;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        config(['organizations.creation' => 'installation', 'plugins.admin_organization_id' => null]);
        $this->home = $this->organization('Home');
        $this->client = $this->organization('Client');
        $this->admin = $this->homeUser($this->home);
        $this->addMember($this->client, $this->admin, 'admin');
    }

    public function test_an_administrator_deletes_an_organization_by_typing_its_name(): void
    {
        $seen = [];
        add_action('organization_status_changed', function (Organization $organization, bool $active, ?User $actor) use (&$seen) {
            $seen[] = [$organization->id, $active, $actor?->id];
        });

        $this->actingAs($this->admin)->get(route('organizations.index'))
            ->assertInertia(fn ($page) => $page
                ->where('organizations.data.0.canDelete', false)
                ->where('organizations.data.1.canDelete', true));

        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $this->client->id), ['name' => ' Client '])
            ->assertRedirect(route('organizations.index'))
            ->assertSessionHas('success');

        $this->assertSoftDeleted('organizations', ['id' => $this->client->id, 'is_active' => false]);
        $this->assertSame([[$this->client->id, false, $this->admin->id]], $seen);
        $this->assertDatabaseHas('organizations', ['id' => $this->home->id, 'is_active' => true, 'deleted_at' => null]);

        $this->actingAs($this->admin)->get(route('organizations.index'))
            ->assertInertia(fn ($page) => $page->has('organizations.data', 1));

        // Gone for good: a second attempt finds nothing.
        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $this->client->id), ['name' => 'Client'])
            ->assertNotFound();
    }

    public function test_a_deleted_organizations_name_can_be_used_again(): void
    {
        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $this->client->id), ['name' => 'Client'])
            ->assertSessionHas('success');

        $again = $this->organization('Client');

        $this->assertNotSame($this->client->id, $again->id);
        $this->assertNotSame($this->client->fresh()?->slug ?? Organization::withTrashed()->find($this->client->id)->slug, $again->slug);
    }

    public function test_a_wrong_or_missing_name_deletes_nothing(): void
    {
        foreach ([['name' => 'client'], ['name' => 'Clien'], ['name' => ''], []] as $payload) {
            $this->actingAs($this->admin)
                ->delete(route('organizations.destroy', $this->client->id), $payload)
                ->assertRedirect()
                ->assertSessionHas('error');
        }

        $this->assertDatabaseHas('organizations', ['id' => $this->client->id, 'is_active' => true, 'deleted_at' => null]);
    }

    public function test_the_home_and_main_organization_cannot_be_deleted(): void
    {
        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $this->home->id), ['name' => 'Home'])
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('organizations', ['id' => $this->home->id, 'is_active' => true, 'deleted_at' => null]);
    }

    public function test_a_plain_member_of_the_organization_cannot_delete_it(): void
    {
        $other = $this->organization('Other');
        $this->addMember($other, $this->admin, 'member');

        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $other->id), ['name' => 'Other'])
            ->assertForbidden();

        $this->assertDatabaseHas('organizations', ['id' => $other->id, 'is_active' => true, 'deleted_at' => null]);
    }

    public function test_an_administrator_of_another_organization_cannot_delete(): void
    {
        $clientAdmin = $this->homeUser($this->client, 'admin', 'Casey');
        $third = $this->organization('Third');
        $this->addMember($third, $clientAdmin, 'admin');

        $this->actingAs($clientAdmin)
            ->delete(route('organizations.destroy', $third->id), ['name' => 'Third'])
            ->assertForbidden();

        $this->assertDatabaseHas('organizations', ['id' => $third->id, 'is_active' => true, 'deleted_at' => null]);
    }

    public function test_an_organization_the_user_does_not_belong_to_is_not_found(): void
    {
        $unrelated = $this->organization('Unrelated');

        $this->actingAs($this->admin)
            ->delete(route('organizations.destroy', $unrelated->id), ['name' => 'Unrelated'])
            ->assertNotFound();

        $this->assertDatabaseHas('organizations', ['id' => $unrelated->id, 'is_active' => true, 'deleted_at' => null]);
    }
}
