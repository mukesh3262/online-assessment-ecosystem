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
        Schema::create('progress_trackings', function (Blueprint $table) {
            $table->id();
            $table->string('trackable_type'); // Polymorphic relationship
            $table->unsignedBigInteger('trackable_id');
            $table->string('session_id')->nullable(); // For tracking specific sessions
            $table->enum('status', ['pending', 'starting', 'processing', 'completed', 'failed', 'cancelled', 'paused']);
            $table->string('phase')->nullable(); // Current phase
            $table->unsignedInteger('current_step')->default(0);
            $table->unsignedInteger('total_steps')->default(0);
            $table->unsignedInteger('processed_items')->default(0);
            $table->unsignedInteger('total_items')->default(0);
            $table->decimal('percentage', 5, 2)->default(0);
            $table->string('message')->nullable();
            $table->json('metadata')->nullable(); // Additional data
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('last_activity_at')->nullable();
            $table->unsignedInteger('estimated_seconds_remaining')->nullable();
            $table->boolean('is_cancellable')->default(true);
            $table->boolean('is_pausable')->default(false);
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['trackable_type', 'trackable_id']);
            $table->index('session_id');
            $table->index('status');
            $table->index('last_activity_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('progress_trackings');
    }
};
