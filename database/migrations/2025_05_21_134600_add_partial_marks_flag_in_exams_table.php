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
        Schema::table('exams', function (Blueprint $table) {
            $table->unsignedTinyInteger('is_partial_marks')->default(0)->after('passing_marks');
        });

        Schema::table('exam_attempt_answers', function (Blueprint $table) {
            $table->dropForeign(['given_option_id']);
            $table->dropColumn('given_option_id');
        });

        Schema::table('exam_attempt_answers', function (Blueprint $table) {
            $table->json('given_option_id')->nullable()->after('question_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exams', function (Blueprint $table) {
            $table->dropColumn(['is_partial_marks']);
        });
        
       
        Schema::table('exam_attempt_answers', function (Blueprint $table) {
            $table->dropColumn('given_option_id');
            $table->foreignId('given_option_id')->nullable()->constrained('question_options')->onDelete('cascade')->after('question_id');
        });
    }
};
