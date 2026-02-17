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
            $table->boolean('exam_submitted')->after('time_taken')->default(false);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_attendees', function (Blueprint $table) {
            $table->dropColumn('exam_submitted');
        });
    }
};
