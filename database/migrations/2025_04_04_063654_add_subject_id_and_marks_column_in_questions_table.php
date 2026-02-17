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
            $table->foreignId('subject_id')->after('uuid')->nullable()->constrained('subjects', 'id')->cascadeOnDelete();
            $table->decimal('positive_marks', 6, 2)->after('rejection_reason')->default(0);
            $table->decimal('negative_marks', 6, 2)->after('positive_marks')->default(0);
        });


    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropForeign(['subject_id']);
            $table->dropColumn(['subject_id','positive_marks', 'negative_marks']);
        });
    }
};
