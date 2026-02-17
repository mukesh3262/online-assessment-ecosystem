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
        Schema::table('questions', function (Blueprint $table) {
            $table->dropColumn('positive_marks');
            $table->dropColumn('negative_marks');
            $table->dropColumn('not_attempted_marks');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->decimal('positive_marks', 6, 2)->after('rejection_reason')->default(0);
            $table->decimal('negative_marks', 6, 2)->after('positive_marks')->default(0);
            $table->decimal('not_attempted_marks', 6, 2)->after('negative_marks')->default(0);
        });
    }
};
