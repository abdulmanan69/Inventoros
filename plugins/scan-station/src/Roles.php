<?php

declare(strict_types=1);

namespace Plugins\ScanStation;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Gives the app's ready-made "Warehouse staff" role the scan station, once
 * in every organization: that role already holds what the station's actions
 * ask for (move, adjust, receive, count), so nobody has to tick it by hand.
 *
 * Each organization is set up exactly once (scan_station_role_defaults
 * remembers it), so a grant an administrator later takes away stays away.
 */
final class Roles
{
    /** Bumped with every change to the table or the default grant. */
    public const VERSION = '1.1.0';

    public const PERMISSION = 'scan-station.use';

    public static function createTable(): void
    {
        if (! Schema::hasTable('scan_station_role_defaults')) {
            Schema::create('scan_station_role_defaults', function (Blueprint $table) {
                $table->unsignedBigInteger('organization_id')->primary();
                $table->timestamp('created_at')->nullable();
            });
        }
    }

    /** Set up every organization that has not been set up yet. */
    public static function ensureAll(): void
    {
        if (! Schema::hasTable('scan_station_role_defaults') || ! Schema::hasTable('organizations') || ! Schema::hasTable('roles')) {
            return;
        }

        $done = DB::table('scan_station_role_defaults')->pluck('organization_id')->all();
        $pending = DB::table('organizations')->whereNotIn('id', $done)->pluck('id');

        foreach ($pending as $organizationId) {
            self::ensureFor((int) $organizationId);
        }
    }

    public static function ensureFor(int $organizationId): void
    {
        if (! Schema::hasTable('scan_station_role_defaults')) {
            return;
        }

        DB::transaction(function () use ($organizationId) {
            // The primary key makes this the one run for the organization.
            $claimed = DB::table('scan_station_role_defaults')->insertOrIgnore([
                'organization_id' => $organizationId,
                'created_at' => now(),
            ]);
            if ($claimed === 0) {
                return;
            }

            $roles = DB::table('roles')->where('organization_id', $organizationId)->get(['id', 'name', 'slug', 'permissions']);
            $role = $roles->firstWhere('slug', "warehouse-staff-org-{$organizationId}")
                ?? $roles->first(fn ($candidate) => mb_strtolower((string) $candidate->name) === 'warehouse staff');
            if (! $role) {
                return;
            }

            $current = json_decode((string) $role->permissions, true);
            $current = is_array($current) ? $current : [];
            if (in_array(self::PERMISSION, $current, true)) {
                return;
            }

            DB::table('roles')->where('id', $role->id)->update([
                'permissions' => json_encode([...$current, self::PERMISSION]),
                'updated_at' => now(),
            ]);
        });
    }
}
