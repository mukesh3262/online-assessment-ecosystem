<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Remove fields
            $table->dropColumn(['name', 'mobile_verified_at', 'mobile_otp', 'mobile_otp_expired_at', 'is_push_enabled']);

            // Add fields
            $table->uuid('uuid')->after('id')->nullable();
            $table->string('first_name')->after('uuid');
            $table->string('last_name')->after('first_name');
            $table->string('assessment_class', 50)->after('last_name')->nullable();
            $table->string('school_name')->after('assessment_class')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Remove fields
            $table->dropColumn(['uuid', 'first_name', 'last_name', 'assessment_class', 'school_name']);

            // Add fields
            $table->string('name')->after('id')->nullable();
            $table->timestamp('mobile_verified_at')->after('mobile')->nullable();
            $table->integer('mobile_otp', false)->unsigned()->after('mobile_verified_at')->nullable();
            $table->timestamp('mobile_otp_expired_at')->after('mobile_otp')->nullable();
            $table->unsignedTinyInteger('is_push_enabled')->after('mobile_otp_expired_at')->default(1);
        });
    }
};
