<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The plugin's own tables. Amounts are decimal(18,2) in the organization's
 * currency. Orders and payments stay in the core tables; a stop only points
 * at them.
 */
final class Tables
{
    /** Bumped with every change to the tables or the default roles. */
    public const VERSION = '1.4.0';

    public static function create(): void
    {
        if (! Schema::hasTable('dsp_role_defaults')) {
            // Organizations whose default roles (see Roles) are set up.
            Schema::create('dsp_role_defaults', function (Blueprint $table) {
                $table->unsignedBigInteger('organization_id')->primary();
                $table->timestamp('created_at')->nullable();
            });
        }

        if (! Schema::hasTable('dsp_vehicles')) {
            Schema::create('dsp_vehicles', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('name', 120);
                $table->string('plate', 40)->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
                $table->index('organization_id', 'dsp_vehicles_org_index');
            });
        }

        if (! Schema::hasTable('dsp_riders')) {
            Schema::create('dsp_riders', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->string('name', 120);
                $table->string('phone', 40)->nullable();
                // The app user who signs in as this rider, when there is one.
                $table->unsignedBigInteger('user_id')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
                $table->index('organization_id', 'dsp_riders_org_index');
                $table->index('user_id', 'dsp_riders_user_index');
            });
        }

        if (! Schema::hasTable('dsp_runs')) {
            Schema::create('dsp_runs', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedInteger('seq');
                $table->string('number', 32);
                $table->date('date');
                $table->unsignedBigInteger('rider_id');
                $table->unsignedBigInteger('vehicle_id')->nullable();
                // open (being loaded), out (on the road), settled, cancelled
                $table->string('status', 12)->default('open');
                $table->string('notes', 500)->nullable();
                $table->decimal('cash_handed', 18, 2)->nullable();
                $table->string('settle_note', 500)->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamp('dispatched_at')->nullable();
                $table->unsignedBigInteger('settled_by')->nullable();
                $table->timestamp('settled_at')->nullable();
                $table->timestamps();
                $table->unique(['organization_id', 'seq'], 'dsp_runs_seq_unique');
                $table->index(['organization_id', 'status'], 'dsp_runs_status_index');
                $table->index('rider_id', 'dsp_runs_rider_index');
            });
        }

        if (! Schema::hasTable('dsp_rider_entries')) {
            // What a rider owes the company (positive) or is owed (negative):
            // cash short or over at settlement, and what was paid back since.
            Schema::create('dsp_rider_entries', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('rider_id');
                $table->unsignedBigInteger('run_id')->nullable();
                // shortage, excess, repayment (rider pays in), payout (rider is paid)
                $table->string('kind', 12);
                $table->decimal('amount', 18, 2);
                $table->string('note', 500)->nullable();
                // The Accounts voucher, when that plugin is active.
                $table->unsignedBigInteger('voucher_id')->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();
                $table->index(['organization_id', 'rider_id'], 'dsp_rider_entries_rider_index');
            });
        }

        if (! Schema::hasTable('dsp_stops')) {
            Schema::create('dsp_stops', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('run_id');
                $table->unsignedBigInteger('order_id');
                $table->unsignedInteger('position')->default(0);
                // pending, delivered, failed (not delivered, try again),
                // returned (refused, goods came back)
                $table->string('status', 12)->default('pending');
                // Cash the rider brought back for this stop.
                $table->decimal('collected', 18, 2)->default(0);
                // The core order payment that cash was recorded as.
                $table->unsignedBigInteger('payment_id')->nullable();
                $table->string('note', 500)->nullable();
                $table->unsignedBigInteger('done_by')->nullable();
                $table->timestamp('done_at')->nullable();
                $table->timestamps();
                $table->unique(['run_id', 'order_id'], 'dsp_stops_run_order_unique');
                $table->index(['organization_id', 'order_id'], 'dsp_stops_order_index');
            });
        }

        // Added in 1.2.0.
        if (! Schema::hasColumn('dsp_stops', 'method')) {
            Schema::table('dsp_stops', function (Blueprint $table) {
                // How the customer paid at the door: cash, bank_transfer or
                // cheque. Only cash is counted when the rider settles.
                $table->string('method', 16)->default('cash');
                // Goods the customer did not take ("2 x Gloves"), and the
                // core return raised for them.
                $table->string('refused', 1000)->nullable();
                $table->unsignedBigInteger('return_id')->nullable();
            });
        }
        // Added in 1.4.0.
        if (! Schema::hasColumn('dsp_stops', 'signature')) {
            Schema::table('dsp_stops', function (Blueprint $table) {
                // The receiver's signature drawn on the rider's phone, as a
                // small PNG data URL.
                $table->mediumText('signature')->nullable();
            });
        }
        if (! Schema::hasTable('dsp_customer_notes')) {
            // What a rider should know about delivering to a customer
            // ("back gate", "after 2 pm"). Shown on every later stop.
            Schema::create('dsp_customer_notes', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('customer_id');
                $table->string('note', 500);
                $table->unsignedBigInteger('updated_by')->nullable();
                $table->timestamps();
                $table->unique(['organization_id', 'customer_id'], 'dsp_customer_notes_unique');
            });
        }

        // Added in 1.3.0: proof of delivery.
        if (! Schema::hasColumn('dsp_stops', 'received_by')) {
            Schema::table('dsp_stops', function (Blueprint $table) {
                // Who took the goods at the door, and where the rider's phone
                // was when the stop was marked (when the phone allowed it).
                $table->string('received_by', 120)->nullable();
                $table->decimal('lat', 10, 7)->nullable();
                $table->decimal('lng', 10, 7)->nullable();
            });
        }
        if (! Schema::hasColumn('dsp_runs', 'taken_from')) {
            Schema::table('dsp_runs', function (Blueprint $table) {
                // The run whose remaining stops this run took over.
                $table->unsignedBigInteger('taken_from')->nullable();
            });
        }
    }
}
