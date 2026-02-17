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
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->string('code')->unique();
            $table->string('type', 50)->default('mcq')->comment('mcq, blanks');
            $table->string('assessment_class', 50)->nullable();
            $table->longText('question');
            $table->longText('solution')->nullable();
            $table->string('status', 20)->default('pending')->comment('pending, approved, rejected');
            $table->text('rejection_reason')->nullable();
            $table->unsignedTinyInteger('is_active')->default(1);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
