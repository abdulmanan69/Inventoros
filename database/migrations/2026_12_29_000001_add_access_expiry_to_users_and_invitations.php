<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Time-limited access, for example a two-day demo account. An invitation
 * can carry a number of days; the account it creates may sign in until
 * that many days after it was accepted, and not after.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->timestamp('access_expires_at')->nullable()->index();
        });

        Schema::table('organization_invitations', function (Blueprint $table): void {
            $table->unsignedSmallInteger('access_days')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('organization_invitations', function (Blueprint $table): void {
            $table->dropColumn('access_days');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['access_expires_at']);
            $table->dropColumn('access_expires_at');
        });
    }
};
