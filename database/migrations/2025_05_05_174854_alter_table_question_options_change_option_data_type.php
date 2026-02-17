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
        Schema::table('question_options', function (Blueprint $table) {
            $table->longText('option')->change();
        });

        Schema::table('question_answers', function (Blueprint $table) {
            $table->longText('answer')->change();
            $table->longText('alternative_answer')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('question_options', function (Blueprint $table) {
            $table->string('option')->change(); 
        });
    
        Schema::table('question_answers', function (Blueprint $table) {
            $table->string('answer')->change(); 
            $table->string('alternative_answer')->nullable()->change(); 
        });
    }
};
