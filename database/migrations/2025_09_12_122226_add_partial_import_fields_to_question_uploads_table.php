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
        Schema::table('question_uploads', function (Blueprint $table) {
            // Partial import tracking fields
            $table->integer('total_rows')->default(0)->after('status');
            $table->integer('successful_rows')->default(0)->after('total_rows');
            $table->integer('failed_rows')->default(0)->after('successful_rows');
            $table->integer('skipped_rows')->default(0)->after('failed_rows');
            $table->integer('updated_rows')->default(0)->after('skipped_rows');
            $table->integer('recoverable_errors')->default(0)->after('updated_rows');
            
            // Import configuration
            $table->json('import_options')->nullable()->after('recoverable_errors');
            $table->string('duplicate_handling', 20)->default('skip')->after('import_options');
            $table->boolean('continue_on_error')->default(true)->after('duplicate_handling');
            
            // Failed rows tracking
            $table->string('failed_rows_file')->nullable()->after('continue_on_error');
            $table->json('failed_rows_data')->nullable()->after('failed_rows_file');
            
            // Resume capability
            $table->json('resume_data')->nullable()->after('failed_rows_data');
            $table->integer('last_processed_row')->default(0)->after('resume_data');
            $table->boolean('can_resume')->default(false)->after('last_processed_row');
            
            // Error correction tracking
            $table->json('corrected_errors')->nullable()->after('can_resume');
            $table->integer('correction_attempts')->default(0)->after('corrected_errors');
            
            // Performance metrics
            $table->decimal('processing_time', 10, 2)->nullable()->after('correction_attempts');
            $table->integer('batch_size')->default(50)->after('processing_time');
            
            // Index for performance
            $table->index(['status', 'can_resume']);
            $table->index('failed_rows');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('question_uploads', function (Blueprint $table) {
            // Drop indexes first
            $table->dropIndex(['status', 'can_resume']);
            $table->dropIndex(['failed_rows']);
            
            // Drop columns
            $table->dropColumn([
                'total_rows',
                'successful_rows',
                'failed_rows',
                'skipped_rows',
                'updated_rows',
                'recoverable_errors',
                'import_options',
                'duplicate_handling',
                'continue_on_error',
                'failed_rows_file',
                'failed_rows_data',
                'resume_data',
                'last_processed_row',
                'can_resume',
                'corrected_errors',
                'correction_attempts',
                'processing_time',
                'batch_size',
            ]);
        });
    }
};
