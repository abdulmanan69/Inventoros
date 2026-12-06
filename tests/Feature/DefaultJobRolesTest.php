<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Domains\Organizations\Enums\Permission;
use App\Domains\Organizations\Support\DefaultJobRoles;
use App\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * Ready-made job roles (Cashier, Sales, ...) exist in each organization as
 * roles of its own.
 */
class DefaultJobRolesTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
    }

    public function test_every_job_role_only_names_real_permissions(): void
    {
        $known = array_map(fn (Permission $permission) => $permission->value, Permission::cases());

        foreach (DefaultJobRoles::definitions() as $key => $role) {
            $this->assertNotEmpty($role['permissions'], $key);
            $this->assertSame([], array_values(array_diff($role['permissions'], $known)), "Unknown permission in {$key}");
        }
    }

    public function test_roles_are_created_once_per_organization_and_keep_an_existing_name(): void
    {
        $first = $this->makeOrganization('First Shop');
        $second = $this->makeOrganization('Second Shop');
        Role::create(['organization_id' => $first->id, 'name' => 'Cashier', 'permissions' => ['view_products'], 'is_system' => false]);

        DefaultJobRoles::ensureFor($first->id);
        DefaultJobRoles::ensureFor($first->id);
        DefaultJobRoles::ensureFor($second->id);

        $count = count(DefaultJobRoles::definitions());
        $this->assertSame($count, Role::where('organization_id', $first->id)->count());
        $this->assertSame($count, Role::where('organization_id', $second->id)->count());
        // The organization's own Cashier role is left as it was.
        $this->assertSame(['view_products'], Role::where('organization_id', $first->id)->where('name', 'Cashier')->sole()->permissions);
    }

    public function test_a_member_with_the_cashier_role_can_use_the_counter_and_nothing_administrative(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        DefaultJobRoles::ensureFor($org->id);
        $cashier = $this->makeStaff($org, 'till@example.test', 'member');
        $cashier->roles()->attach(Role::where('organization_id', $org->id)->where('name', 'Cashier')->sole()->id);
        $cashier = $cashier->fresh();
        $product = $this->makeProduct($org, 'SKU-1', 5);

        $this->actingAs($cashier)->get(route('counter.index'))->assertOk();
        $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => '10.00']],
        ])->assertCreated();

        $this->actingAs($cashier)->get(route('users.index'))->assertForbidden();
        $this->actingAs($cashier)->get(route('products.create'))->assertForbidden();
    }
}
