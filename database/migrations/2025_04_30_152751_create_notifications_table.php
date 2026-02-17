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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->uuid();
            $table->string('receiver_type'); 
            $table->bigInteger('receiver_id');
            $table->string('target_type');
            $table->bigInteger('target_id');
            $table->string('title');
            $table->text('message');
            $table->tinyInteger('is_read')->default(0);
            $table->timestamps();

            $table->unique(['receiver_type', 'receiver_id', 'target_type', 'target_id'], 'unique_notification_target');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
