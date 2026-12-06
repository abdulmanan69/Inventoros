<?php

use App\Domains\Organizations\Support\DefaultJobRoles;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Give every existing organization the ready-made job roles (Cashier, Sales,
 * Warehouse staff, Purchasing, Accountant). New organizations get them when
 * they are created. Nobody is assigned a role here.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (DB::table('organizations')->pluck('id') as $organizationId) {
            DefaultJobRoles::ensureFor((int) $organizationId);
        }
    }

    public function down(): void
    {
        // Only roles nobody holds are removed; the slug marks the ones made here.
        foreach (array_keys(DefaultJobRoles::definitions()) as $key) {
            DB::table('roles')
                ->where('slug', 'like', "{$key}-org-%")
                ->where('is_system', false)
                ->whereNotExists(fn ($query) => $query->selectRaw('1')->from('role_user')->whereColumn('role_user.role_id', 'roles.id'))
                ->delete();
        }
    }
};
