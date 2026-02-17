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
        Schema::create('question_uploads', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->string('name')->nullable();
            $table->string('file');
            $table->foreignId('uploaded_by_id')->constrained('admins', 'id')->cascadeOnDelete();
            $table->string('status', 20)->default('in_queue')->comment('in_queue, uploading, uploaded, failed');
            $table->longText('errors')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_uploads');
    }
};
