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
            $table->integer('tab_change_count')->default(0)->after('time_taken');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_attendees', function (Blueprint $table) {
            $table->dropColumn('tab_change_count');
        });
    }
};
