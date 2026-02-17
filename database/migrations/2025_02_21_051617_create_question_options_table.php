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
        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->foreignId('question_id')->constrained('questions', 'id')->cascadeOnDelete();
            $table->string('option');
            $table->string('type', 20)->default('text')->comment('text, image');
            $table->integer('order')->default(1);
            $table->unsignedInteger('is_correct')->default(0);
            $table->decimal('marks', 6, 2)->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_options');
    }
};
