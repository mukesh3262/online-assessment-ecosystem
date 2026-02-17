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
            $table->decimal('not_attempted_marks', 6, 2)->after('negative_marks')->default(0);
        });

        Schema::table('exams', function (Blueprint $table) {
            $table->decimal('not_attempted_marks', 6, 2)->after('negative_marks')->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropColumn('not_attempted_marks');
        });

        Schema::table('exams', function (Blueprint $table) {
            $table->dropColumn('not_attempted_marks');
        });
    }
};
