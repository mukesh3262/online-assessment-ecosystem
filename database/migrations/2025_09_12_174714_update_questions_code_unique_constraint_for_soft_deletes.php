<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Check if the unique constraint exists and drop it
        $indexes = DB::select('SHOW INDEX FROM questions WHERE Key_name LIKE "%code%" AND Non_unique = 0');
        
        if (!empty($indexes)) {
            foreach ($indexes as $index) {
                DB::statement("DROP INDEX `{$index->Key_name}` ON questions");
            }
        }
        
        // For MySQL/MariaDB, create a solution that allows duplicate codes for soft-deleted records
        // We'll remove the constraint entirely and rely on application-level validation
        // The import classes already check for duplicates excluding soft-deleted records
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Restore the original unique constraint
        Schema::table('questions', function (Blueprint $table) {
            $table->unique('code');
        });
    }
};
