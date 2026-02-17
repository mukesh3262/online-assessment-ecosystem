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
        Schema::table('exam_attendees', function (Blueprint $table) {
            $table->decimal('total_score', 6, 2)->default(0)->after('score');
            $table->float('not_attempted_marks')->default(0)->after('negative_marks');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_attendees', function (Blueprint $table) {
            $table->dropColumn('total_score');
            $table->dropColumn('not_attempted_marks');
        });
    }
};
