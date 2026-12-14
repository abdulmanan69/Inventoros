<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domains\Organizations\Enums\Permission;
use App\Domains\Organizations\Models\Organization;
use App\Domains\Organizations\Models\User;
use App\Domains\Organizations\Services\ActiveOrganization;
use App\Domains\Organizations\Services\OrganizationMembershipService;
use App\Domains\Organizations\Support\OrganizationCreation;
use App\Domains\Platform\Support\PluginAdministration;
use App\Domains\Reporting\Services\OrganizationOverviewService;
use App\Domains\Stock\Services\WarehouseService;
use App\Http\Requests\Organizations\StoreOrganizationRequest;
use App\Support\PrintBranding;
use DateTimeZone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

final class OrganizationController extends Controller
{
    public function index(
        Request $request,
        OrganizationMembershipService $memberships,
        ActiveOrganization $active,
        OrganizationOverviewService $overview,
    ): Response {
        $viewer = $request->user();
        $query = $memberships->organizationsForQuery($viewer);
        abort_unless(OrganizationCreation::allows($viewer) || (clone $query)->limit(2)->pluck('id')->count() === 2, 403);

        $filters = $request->validate(['search' => ['nullable', 'string', 'max:255']]);
        $search = $filters['search'] ?? '';
        $page = $query->when($search !== '', fn ($q) => $q->whereLike('name', '%'.$search.'%'))
            ->paginate(25)->withQueryString();
        $organizations = collect($page->items());
        $mayDelete = OrganizationCreation::allows($viewer);
        $mayBrand = $this->ownsInstallation($viewer, $active);

        return Inertia::render('Organizations/Index', [
            'organizations' => fn () => $page->through(function (Organization $organization) use ($viewer, $active, $mayDelete, $mayBrand): array {
                $member = $active->userIn($viewer, $organization->id);

                return [
                    'id' => $organization->id,
                    'name' => $organization->name,
                    'home' => $organization->id === $viewer->homeOrganizationId(),
                    'role' => $member?->role,
                    'canManageMembers' => $member?->hasPermission(Permission::MANAGE_MEMBERS) ?? false,
                    'canViewSettings' => $member?->hasPermission(Permission::VIEW_SETTINGS) ?? false,
                    // Only the installation's own administrators see or change the footer line.
                    'printBranding' => $mayBrand ? PrintBranding::enabled($organization) : null,
                    'canDelete' => $mayDelete
                        && $this->administers($member)
                        && ! $this->isProtected($viewer, $organization),
                ];
            }),
            'filters' => ['search' => $search],
            'metrics' => Inertia::defer(fn () => $overview->metrics($viewer, $organizations)),
            'pluginComponents' => fn () => plugin_slots('organizations.index', ['header', 'organization-actions']),
        ]);
    }

    public function none(Request $request): Response|RedirectResponse
    {
        return $request->user()->organization_id === null
            ? Inertia::render('Organizations/None')
            : to_route('dashboard');
    }

    public function create(Request $request): Response
    {
        abort_unless(OrganizationCreation::allows($request->user()), 403);

        return Inertia::render('Organizations/Create', [
            'timezone' => $request->user()->organization?->timezone ?: 'UTC',
            'timezones' => DateTimeZone::listIdentifiers(),
            'pluginComponents' => plugin_slots('organizations.create', ['before-submit']),
        ]);
    }

    public function store(
        StoreOrganizationRequest $request,
        OrganizationMembershipService $memberships,
        ActiveOrganization $active,
        WarehouseService $warehouses,
    ): RedirectResponse {
        $actor = $request->user();
        $data = $request->validated();

        $organization = DB::transaction(function () use ($actor, $data, $memberships, $active, $warehouses): Organization {
            $organization = $memberships->createOrganization(Arr::only($data, ['name', 'currency', 'timezone']), $actor, $actor, [
                'source' => 'web',
                'created_from_organization_id' => $actor->organization_id,
                'plugins' => $data['plugins'] ?? [],
            ]);

            if ($data['create_warehouse'] ?? false) {
                $active->runAs($actor, $organization->id, [Permission::CREATE_WAREHOUSES],
                    fn (User $member) => $warehouses->create($member, ['name' => $data['warehouse_name']]));
            }

            return $organization;
        });

        $active->switchTo($request, $actor, $organization->id);

        return redirect()->route('organization.members.index')->with('success', __('Organization created successfully.'));
    }

    /**
     * Delete an organization the actor administers. Three are off limits:
     * the one they are working in, their home organization and the
     * installation's main (plugin administrator) organization. The name must
     * be typed to confirm.
     */
    public function destroy(
        Request $request,
        int $organization,
        OrganizationMembershipService $memberships,
        ActiveOrganization $active,
    ): RedirectResponse {
        $actor = $request->user();
        abort_unless(OrganizationCreation::allows($actor), 403);

        $target = $memberships->organizationsForQuery($actor)->whereKey($organization)->firstOrFail();
        abort_unless($this->administers($active->userIn($actor, $target->id)), 403);

        if ($this->isProtected($actor, $target)) {
            return back()->with('error', __('This organization cannot be deleted: it is the one you are working in, your home organization or the main organization of this installation. Switch to another organization first.'));
        }

        $typed = trim((string) $request->input('name'));
        if ($typed === '' || $typed !== trim((string) $target->name)) {
            return back()->with('error', __('The name you typed does not match. Nothing was deleted.'));
        }

        $memberships->deleteOrganization($target, $actor);

        return to_route('organizations.index')->with('success', __('Organization deleted.'));
    }

    /**
     * Switch the supplier's footer line on printed documents on or off for
     * one organization. Reserved for administrators of the installation's
     * main organization, so a customer cannot remove it themselves.
     */
    public function printBranding(
        Request $request,
        int $organization,
        OrganizationMembershipService $memberships,
        ActiveOrganization $active,
    ): RedirectResponse {
        $actor = $request->user();
        abort_unless($this->ownsInstallation($actor, $active), 403);
        $data = $request->validate(['enabled' => ['required', 'boolean']]);

        $target = $memberships->organizationsForQuery($actor)->whereKey($organization)->firstOrFail();
        PrintBranding::set($target, (bool) $data['enabled']);

        return back()->with('success', $data['enabled']
            ? __('Footer branding is on for :name.', ['name' => $target->name])
            : __('Footer branding is off for :name.', ['name' => $target->name]));
    }

    private function ownsInstallation(User $viewer, ActiveOrganization $active): bool
    {
        $main = PluginAdministration::organizationId();

        return $main !== null && $this->administers($active->userIn($viewer, $main));
    }

    private function administers(?User $member): bool
    {
        return $member !== null && $member->is_admin && $member->hasPermission('manage_organization');
    }

    private function isProtected(User $actor, Organization $organization): bool
    {
        $id = (int) $organization->id;

        return $id === (int) $actor->organization_id
            || $id === (int) $actor->homeOrganizationId()
            || $id === PluginAdministration::organizationId();
    }
}
