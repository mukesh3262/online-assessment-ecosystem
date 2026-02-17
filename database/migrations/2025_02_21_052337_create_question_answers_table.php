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
        Schema::create('question_answers', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->foreignId('question_id')->constrained('questions', 'id')->cascadeOnDelete();
            $table->string('answer');
            $table->decimal('marks', 6, 2)->default(0);
            $table->decimal('negative_marks', 6, 2)->default(0);
            $table->unsignedInteger('is_case_sensitive')->default(0);
            $table->string('alternative_answer')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_answers');
    }
};
