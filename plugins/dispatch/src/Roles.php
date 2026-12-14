<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Who does what in dispatch, set up once in every organization:
 *
 *  - Warehouse staff (the app's own ready-made role) plan the runs: they may
 *    view and manage.
 *  - Rider (added here) only sees the runs assigned to them and marks their
 *    own stops.
 *
 * Each organization is set up exactly once (dsp_role_defaults remembers it),
 * so a permission an administrator later takes away stays away, and a role
 * they renamed or deleted is not brought back.
 */
final class Roles
{
    public const PLANNER = ['dispatch.view', 'dispatch.manage'];

    public const RIDER = [
        'name' => 'Rider',
        'description' => 'Delivers the orders on their own dispatch runs and records the cash collected. Sees nothing else.',
        'permissions' => ['dispatch.view', 'dispatch.deliver'],
    ];

    /** Set up every organization that has not been set up yet. */
    public static function ensureAll(): void
    {
        if (! Schema::hasTable('dsp_role_defaults') || ! Schema::hasTable('organizations') || ! Schema::hasTable('roles')) {
            return;
        }

        $done = DB::table('dsp_role_defaults')->pluck('organization_id')->all();
        $pending = DB::table('organizations')->whereNotIn('id', $done)->pluck('id');

        foreach ($pending as $organizationId) {
            self::ensureFor((int) $organizationId);
        }
    }

    public static function ensureFor(int $organizationId): void
    {
        if (! Schema::hasTable('dsp_role_defaults')) {
            return;
        }

        DB::transaction(function () use ($organizationId) {
            // The primary key makes this the one run for the organization.
            $claimed = DB::table('dsp_role_defaults')->insertOrIgnore([
                'organization_id' => $organizationId,
                'created_at' => now(),
            ]);
            if ($claimed === 0) {
                return;
            }

            $roles = DB::table('roles')->where('organization_id', $organizationId)->get(['id', 'name', 'slug', 'permissions']);
            $named = fn (string $name) => $roles->first(fn ($role) => mb_strtolower((string) $role->name) === mb_strtolower($name));

            $planner = $roles->firstWhere('slug', "warehouse-staff-org-{$organizationId}") ?? $named('Warehouse staff');
            if ($planner) {
                self::grant($planner, self::PLANNER);
            }

            $slug = "rider-org-{$organizationId}";
            $rider = $roles->firstWhere('slug', $slug) ?? $named(self::RIDER['name']);
            if ($rider) {
                // Left from an earlier install: give it its permissions back.
                self::grant($rider, self::RIDER['permissions']);
            } elseif (! DB::table('roles')->where('slug', $slug)->exists()) {
                DB::table('roles')->insert([
                    'organization_id' => $organizationId,
                    'name' => self::RIDER['name'],
                    'slug' => $slug,
                    'description' => self::RIDER['description'],
                    'permissions' => json_encode(self::RIDER['permissions']),
                    'is_system' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    /** @param  array<int, string>  $permissions */
    private static function grant(object $role, array $permissions): void
    {
        $current = json_decode((string) $role->permissions, true);
        $current = is_array($current) ? $current : [];
        $next = array_values(array_unique(array_merge($current, $permissions)));

        if ($next !== $current) {
            DB::table('roles')->where('id', $role->id)->update([
                'permissions' => json_encode($next),
                'updated_at' => now(),
            ]);
        }
    }
}
