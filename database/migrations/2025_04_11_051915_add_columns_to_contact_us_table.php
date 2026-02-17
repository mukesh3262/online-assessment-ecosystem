<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('contact_us')->truncate();
        Schema::table('contact_us', function (Blueprint $table) {


            if (!Schema::hasColumn('contact_us', 'uuid')) {
                $table->uuid()->after('id');
            }
            if (!Schema::hasColumn('contact_us', 'enquiry_id')) {
                $table->string('enquiry_id', 3)->after('uuid');
            }
            if (!Schema::hasColumn('contact_us', 'assigned_to')) {
                $table->foreignId('assigned_to')->after('message')->nullable()->constrained('admins', 'id')->cascadeOnDelete();
            }
            if (!Schema::hasColumn('contact_us', 'status')) {
                $table->string('status', 20)->after('assigned_to')->default('open')->comment('open, in progress, resolved');
            }
            if (!Schema::hasColumn('contact_us', 'notes')) {
                $table->text('notes')->after('status')->nullable();
            }
            $table->string('enquiry_id', 3)->after('uuid')->nullable()->change();
            $table->unique('enquiry_id'); 
            
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contact_us', function (Blueprint $table) {
            $table->dropForeign(['assigned_to']);
            $table->dropColumn(['uuid','enquiry_id', 'assigned_to', 'status', 'notes']);
        });
    }
};
