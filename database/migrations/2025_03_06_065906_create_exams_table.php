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
        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->string('code')->unique();
            $table->string('name');
            $table->timestamp('start_date');
            $table->timestamp('end_date');
            $table->bigInteger('duration')->nullable()->comment('in seconds');
            $table->string('type')->comment('mock, live');
            $table->string('assessment_class', 50)->nullable();
            $table->string('attachment', 100)->nullable();
            $table->longText('overview')->nullable();
            $table->longText('instructions')->nullable();
            $table->longText('question_format')->nullable();
            $table->string('exam_status', 20)->default('scheduled')->comment('scheduled, completed, active, paused, cancelled');
            $table->string('verification_status', 20)->default('pending')->comment('pending, approved, rejected');
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};
