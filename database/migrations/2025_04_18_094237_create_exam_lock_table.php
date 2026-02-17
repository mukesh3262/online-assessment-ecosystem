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
        Schema::create('exam_lock', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->foreignId('exam_id')->nullable()->constrained('exams', 'id')->cascadeOnDelete();
            $table->foreignId('locked_by')->nullable()->constrained('admins', 'id')->cascadeOnDelete();
            $table->enum('action', ['locked', 'unlocked']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_lock');
    }
};
