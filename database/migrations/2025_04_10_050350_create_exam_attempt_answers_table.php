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
        Schema::create('exam_attempt_answers', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('exam_attendee_id')->constrained('exam_attendees')->onDelete('cascade');
            $table->foreignId('question_id')->constrained('questions')->onDelete('cascade');
            $table->foreignId('given_option_id')->nullable()->constrained('question_options')->onDelete('cascade');
            $table->text('given_text_answer')->nullable();
            $table->boolean('is_attempted')->default(false);
            $table->boolean('is_answered')->default(false);
            $table->boolean('marked_for_review')->default(false);
            $table->boolean('is_correct')->default(false);
            $table->string('correct_answer')->nullable();
            $table->float('marks_obtained')->default(0);
            $table->integer('time_spent')->nullable()->comment('In seconds');
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_attempt_answers');
    }
};
