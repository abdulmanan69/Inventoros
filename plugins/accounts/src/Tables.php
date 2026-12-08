<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The plugin's own tables. All amounts are decimal(18,2) in the
 * organization's currency.
 */
final class Tables
{
    public static function create(): void
    {
        if (! Schema::hasTable('acc_accounts')) {
            Schema::create('acc_accounts', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('code', 20);
                $table->string('name', 120);
                // asset, liability, equity, income, expense
                $table->string('type', 12);
                // cash, bank, receivable, payable, inventory, fixed_asset, cogs, ...
                $table->string('kind', 32)->nullable();
                // Set on the accounts automatic postings use; never changed.
                $table->string('system_key', 40)->nullable();
                $table->string('bank_name', 120)->nullable();
                $table->string('account_number', 60)->nullable();
                $table->string('branch', 120)->nullable();
                $table->string('notes', 255)->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
                $table->unique(['organization_id', 'code'], 'acc_accounts_code_unique');
                $table->unique(['organization_id', 'system_key'], 'acc_accounts_key_unique');
            });
        }

        if (! Schema::hasTable('acc_vouchers')) {
            Schema::create('acc_vouchers', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('type', 24);
                $table->unsignedInteger('seq');
                $table->string('number', 32);
                $table->date('date');
                $table->text('narration')->nullable();
                $table->string('reference', 120)->nullable();
                $table->string('payee', 160)->nullable();
                // The warehouse record an automatic voucher mirrors.
                $table->string('source_type', 40)->nullable();
                $table->unsignedBigInteger('source_id')->nullable();
                $table->decimal('amount', 18, 2)->default(0);
                // posted or void
                $table->string('status', 10)->default('posted');
                $table->unsignedBigInteger('created_by')->nullable();
                $table->unsignedBigInteger('voided_by')->nullable();
                $table->timestamp('voided_at')->nullable();
                $table->string('void_reason', 255)->nullable();
                $table->timestamps();
                $table->unique(['organization_id', 'type', 'seq'], 'acc_vouchers_seq_unique');
                $table->unique(['organization_id', 'source_type', 'source_id'], 'acc_vouchers_source_unique');
                $table->index(['organization_id', 'date'], 'acc_vouchers_date_index');
            });
        }

        if (! Schema::hasTable('acc_lines')) {
            Schema::create('acc_lines', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('voucher_id');
                $table->unsignedBigInteger('account_id');
                $table->date('date');
                $table->decimal('debit', 18, 2)->default(0);
                $table->decimal('credit', 18, 2)->default(0);
                // customer, supplier or employee
                $table->string('party_type', 12)->nullable();
                $table->unsignedBigInteger('party_id')->nullable();
                $table->string('memo', 255)->nullable();
                // False once the voucher is void; reports read posted lines only.
                $table->boolean('posted')->default(true);
                $table->index('voucher_id', 'acc_lines_voucher_index');
                $table->index(['organization_id', 'account_id', 'date'], 'acc_lines_account_index');
                $table->index(['organization_id', 'party_type', 'party_id'], 'acc_lines_party_index');
            });
        }

        if (! Schema::hasTable('acc_assets')) {
            Schema::create('acc_assets', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('name', 160);
                $table->string('code', 40)->nullable();
                $table->unsignedBigInteger('account_id');
                $table->date('purchased_on');
                $table->decimal('cost', 18, 2);
                $table->decimal('salvage', 18, 2)->default(0);
                $table->unsignedInteger('life_months')->default(60);
                $table->decimal('depreciated', 18, 2)->default(0);
                $table->date('depreciated_through')->nullable();
                // active or disposed
                $table->string('status', 12)->default('active');
                $table->date('disposed_on')->nullable();
                $table->decimal('disposal_amount', 18, 2)->nullable();
                $table->unsignedBigInteger('voucher_id')->nullable();
                $table->string('notes', 255)->nullable();
                $table->timestamps();
                $table->index('organization_id', 'acc_assets_org_index');
            });
        }

        if (! Schema::hasTable('acc_employees')) {
            Schema::create('acc_employees', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('name', 160);
                $table->string('code', 40)->nullable();
                $table->string('designation', 120)->nullable();
                $table->string('phone', 40)->nullable();
                $table->string('national_id', 40)->nullable();
                $table->date('joined_on')->nullable();
                $table->decimal('salary', 18, 2)->default(0);
                $table->boolean('is_active')->default(true);
                $table->string('notes', 255)->nullable();
                $table->timestamps();
                $table->index('organization_id', 'acc_employees_org_index');
            });
        }

        if (! Schema::hasTable('acc_purchase_returns')) {
            Schema::create('acc_purchase_returns', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedInteger('seq');
                $table->string('number', 32);
                $table->unsignedBigInteger('supplier_id');
                $table->date('date');
                $table->decimal('total', 18, 2)->default(0);
                $table->string('notes', 255)->nullable();
                $table->unsignedBigInteger('voucher_id')->nullable();
                // posted or void
                $table->string('status', 10)->default('posted');
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();
                $table->unique(['organization_id', 'seq'], 'acc_purchase_returns_seq_unique');
            });
        }

        if (! Schema::hasTable('acc_purchase_return_items')) {
            Schema::create('acc_purchase_return_items', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('purchase_return_id');
                $table->unsignedBigInteger('product_id');
                $table->unsignedBigInteger('product_variant_id')->nullable();
                $table->unsignedBigInteger('location_id')->nullable();
                $table->string('name', 255);
                $table->string('sku', 120)->nullable();
                $table->integer('quantity');
                $table->decimal('unit_cost', 18, 2);
                $table->decimal('total', 18, 2);
                // The stock adjustments this line made, so they are not
                // posted a second time as stock write-offs.
                $table->unsignedBigInteger('stock_adjustment_id')->nullable();
                $table->unsignedBigInteger('void_adjustment_id')->nullable();
                $table->index('purchase_return_id', 'acc_pr_items_return_index');
                $table->index('stock_adjustment_id', 'acc_pr_items_adjustment_index');
                $table->index('void_adjustment_id', 'acc_pr_items_void_index');
            });
        }

        if (! Schema::hasTable('acc_settings')) {
            Schema::create('acc_settings', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id')->unique('acc_settings_org_unique');
                $table->text('data')->nullable();
                $table->timestamps();
            });
        }
    }
}
