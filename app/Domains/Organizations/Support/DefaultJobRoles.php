<?php

declare(strict_types=1);

namespace App\Domains\Organizations\Support;

use Illuminate\Support\Facades\DB;

/**
 * Ready-made roles for common jobs (cashier, sales, warehouse, purchasing,
 * accountant), created in each organization as ordinary roles of its own:
 * they show up under "Additional roles" when a user is created, and the
 * organization may edit or delete them like any role it made itself.
 *
 * Written with the query builder, not the Role model, so it is safe inside
 * a migration and records no "role created" security events.
 */
final class DefaultJobRoles
{
    /**
     * @return array<string, array{name: string, description: string, permissions: array<int, string>}>
     */
    public static function definitions(): array
    {
        return [
            'cashier' => [
                'name' => 'Cashier',
                'description' => 'Sells at the counter: scans items, takes payment, prints receipts.',
                'permissions' => ['view_products', 'view_customers', 'view_orders', 'create_orders', 'view_payments', 'record_payments'],
            ],
            'sales' => [
                'name' => 'Sales',
                'description' => 'Handles customers and orders, payments, shipments and returns.',
                'permissions' => [
                    'view_products', 'view_customers', 'create_customers', 'edit_customers',
                    'view_orders', 'create_orders', 'edit_orders', 'view_payments', 'record_payments',
                    'view_shipments', 'create_shipments', 'manage_returns',
                ],
            ],
            'warehouse-staff' => [
                'name' => 'Warehouse staff',
                'description' => 'Adjusts and transfers stock, receives purchase orders, ships orders and counts stock.',
                'permissions' => [
                    'view_products', 'manage_stock', 'transfer_stock', 'view_warehouses',
                    'view_purchase_orders', 'receive_purchase_orders',
                    'view_orders', 'view_shipments', 'create_shipments',
                    'view_stock_audits', 'create_stock_audits',
                ],
            ],
            'purchasing' => [
                'name' => 'Purchasing',
                'description' => 'Manages suppliers and purchase orders.',
                'permissions' => [
                    'view_products', 'view_suppliers', 'create_suppliers', 'edit_suppliers',
                    'view_purchase_orders', 'create_purchase_orders', 'edit_purchase_orders', 'receive_purchase_orders',
                ],
            ],
            'accountant' => [
                'name' => 'Accountant',
                'description' => 'Sees orders, payments, purchases and reports. Cannot change stock or orders.',
                'permissions' => [
                    'view_products', 'view_customers', 'view_suppliers', 'view_orders', 'view_payments',
                    'view_purchase_orders', 'view_reports', 'export_data',
                ],
            ],
        ];
    }

    /**
     * Create the job roles an organization does not have yet. A role the
     * organization already has under the same name is left as it is.
     */
    public static function ensureFor(int $organizationId): void
    {
        $existing = DB::table('roles')
            ->where('organization_id', $organizationId)
            ->pluck('name')
            ->map(fn ($name) => mb_strtolower((string) $name))
            ->all();

        $now = now();
        foreach (self::definitions() as $key => $role) {
            if (in_array(mb_strtolower($role['name']), $existing, true)) {
                continue;
            }

            // roles.slug is unique across every organization.
            $slug = "{$key}-org-{$organizationId}";
            if (DB::table('roles')->where('slug', $slug)->exists()) {
                continue;
            }

            DB::table('roles')->insert([
                'organization_id' => $organizationId,
                'name' => $role['name'],
                'slug' => $slug,
                'description' => $role['description'],
                'permissions' => json_encode($role['permissions']),
                'is_system' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }
}
