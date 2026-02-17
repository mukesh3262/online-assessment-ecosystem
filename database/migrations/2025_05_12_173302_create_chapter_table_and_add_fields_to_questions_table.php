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
        Schema::create('chapters', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestamps();
        });
        
        // Update questions table to add chapter_id, sub_topic, and complexity
        Schema::table('questions', function (Blueprint $table) {
            $table->foreignId('chapter_id')->after('subject_id')->nullable()->index()->constrained('chapters', 'id')->cascadeOnDelete();

            $table->string('sub_topic')
                  ->after('status')
                  ->nullable();

            $table->unsignedTinyInteger('complexity')
                  ->after('sub_topic')
                  ->nullable()
                  ->default(1);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop newly added columns from questions table
        Schema::table('questions', function (Blueprint $table) {
            $table->dropForeign(['chapter_id']);
            $table->dropColumn(['chapter_id', 'sub_topic', 'complexity']);
        });

        // Drop chapters table
        Schema::dropIfExists('chapters');
    }
};
