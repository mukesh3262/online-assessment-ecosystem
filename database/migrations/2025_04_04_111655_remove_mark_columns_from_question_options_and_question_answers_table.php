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
        Schema::table('question_options', function (Blueprint $table) {
            $table->dropColumn('marks');
        });
        Schema::table('question_answers', function (Blueprint $table) {
            $table->dropColumn('marks');
            $table->dropColumn('negative_marks');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('question_options', function (Blueprint $table) {
            $table->decimal('marks', 6, 2)->after('is_correct')->default(0);
        });
        Schema::table('question_answers', function (Blueprint $table) {
            $table->decimal('marks', 6, 2)->after('answer')->default(0);
            $table->decimal('negative_marks', 6, 2)->after('marks')->default(0);
        });
        
    }
};
