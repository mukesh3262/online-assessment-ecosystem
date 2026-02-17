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
            $table->unsignedInteger('questions')->default(0)->after('user_id');
            $table->unsignedInteger('attempted')->default(0)->after('questions');
            $table->unsignedInteger('answered')->default(0)->after('attempted');
            $table->unsignedInteger('not_answered')->default(0)->after('answered');
            $table->unsignedInteger('marked_for_review')->default(0)->after('not_answered');
            $table->unsignedInteger('correct_answers')->default(0)->after('marked_for_review');
            $table->unsignedInteger('incorrect_answers')->default(0)->after('correct_answers');
            $table->float('positive_marks')->default(0)->after('incorrect_answers');
            $table->float('negative_marks')->default(0)->after('positive_marks');
            $table->unsignedInteger('rank')->nullable()->after('negative_marks'); // can be NULL until calculated
            $table->float('percentage')->default(0)->after('score');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_attendees', function (Blueprint $table) {
            $table->dropColumn([
                'questions', 'attempted', 'answered', 'not_answered', 'marked_for_review',
                'correct_answers', 'incorrect_answers', 'positive_marks', 'negative_marks',
                'rank', 'percentage',
            ]);
        });
    }
};
