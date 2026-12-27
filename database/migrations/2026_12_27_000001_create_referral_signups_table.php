<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * People who asked to join the referral program from the public website.
 * Not tied to an organization: they are leads, not users of the app.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('referral_signups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('phone', 40);
            $table->string('email', 190)->nullable();
            $table->string('city', 120)->nullable();
            $table->string('role', 30)->nullable();
            $table->text('business')->nullable();
            $table->string('source', 60)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->timestamp('contacted_at')->nullable();
            $table->timestamps();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('referral_signups');
    }
};
