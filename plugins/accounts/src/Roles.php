<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The usual split of duties in an accounts office, set up once in every
 * organization so nobody has to tick permissions by hand:
 *
 *  - Accountant (the app's own ready-made role) keeps the books: it may
 *    view, post and manage.
 *  - Accounts assistant (added here) enters vouchers but cannot void them
 *    or change the chart of accounts, budgets, settings or closed periods.
 *
 * Counter, sales, purchasing and warehouse roles get nothing: what they do
 * posts to the books by itself.
 *
 * Each organization is set up exactly once (acc_role_defaults remembers it),
 * so a permission an administrator later takes away stays away, and a role
 * they renamed or deleted is not brought back.
 */
final class Roles
{
    public const ACCOUNTANT = ['accounts.view', 'accounts.post', 'accounts.manage'];

    public const ASSISTANT = [
        'name' => 'Accounts assistant',
        'description' => 'Enters vouchers, expenses, cheques and salaries. Cannot void vouchers or change the chart of accounts, budgets or settings.',
        'permissions' => [
            'view_products', 'view_customers', 'view_suppliers', 'view_orders', 'view_payments',
            'view_purchase_orders', 'view_reports', 'accounts.view', 'accounts.post',
        ],
    ];

    /** Set up every organization that has not been set up yet. */
    public static function ensureAll(): void
    {
        if (! Schema::hasTable('acc_role_defaults') || ! Schema::hasTable('organizations') || ! Schema::hasTable('roles')) {
            return;
        }

        $done = DB::table('acc_role_defaults')->pluck('organization_id')->all();
        $pending = DB::table('organizations')->whereNotIn('id', $done)->pluck('id');

        foreach ($pending as $organizationId) {
            self::ensureFor((int) $organizationId);
        }
    }

    public static function ensureFor(int $organizationId): void
    {
        if (! Schema::hasTable('acc_role_defaults')) {
            return;
        }

        DB::transaction(function () use ($organizationId) {
            // The unique index makes this the one run for the organization.
            $claimed = DB::table('acc_role_defaults')->insertOrIgnore([
                'organization_id' => $organizationId,
                'created_at' => now(),
            ]);
            if ($claimed === 0) {
                return;
            }

            $roles = DB::table('roles')->where('organization_id', $organizationId)->get(['id', 'name', 'slug', 'permissions']);
            $named = fn (string $name) => $roles->first(fn ($role) => mb_strtolower((string) $role->name) === mb_strtolower($name));

            $accountant = $roles->firstWhere('slug', "accountant-org-{$organizationId}") ?? $named('Accountant');
            if ($accountant) {
                $current = json_decode((string) $accountant->permissions, true);
                $current = is_array($current) ? $current : [];
                $next = array_values(array_unique(array_merge($current, self::ACCOUNTANT)));
                if ($next !== $current) {
                    DB::table('roles')->where('id', $accountant->id)->update([
                        'permissions' => json_encode($next),
                        'updated_at' => now(),
                    ]);
                }
            }

            $slug = "accounts-assistant-org-{$organizationId}";
            $assistant = $roles->firstWhere('slug', $slug) ?? $named(self::ASSISTANT['name']);
            if ($assistant) {
                // Left from an earlier install: give it its accounts permissions back.
                $current = json_decode((string) $assistant->permissions, true);
                $current = is_array($current) ? $current : [];
                $next = array_values(array_unique(array_merge($current, ['accounts.view', 'accounts.post'])));
                if ($next !== $current) {
                    DB::table('roles')->where('id', $assistant->id)->update([
                        'permissions' => json_encode($next),
                        'updated_at' => now(),
                    ]);
                }
            } elseif (! DB::table('roles')->where('slug', $slug)->exists()) {
                DB::table('roles')->insert([
                    'organization_id' => $organizationId,
                    'name' => self::ASSISTANT['name'],
                    'slug' => $slug,
                    'description' => self::ASSISTANT['description'],
                    'permissions' => json_encode(self::ASSISTANT['permissions']),
                    'is_system' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }
}
