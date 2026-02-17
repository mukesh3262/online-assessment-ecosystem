<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AssessmentClassPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create permissions for assessment class management
        $permissions = [
            'assessment class list',
            'assessment class add',
            'assessment class edit', 
            'assessment class delete',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'admin']);
        }

        // Assign permissions to super admin role
        $superAdminRole = Role::where('name', 'super admin')->first();
        if ($superAdminRole) {
            $superAdminRole->syncPermissions(array_merge(
                $superAdminRole->permissions->pluck('name')->toArray(),
                $permissions
            ));
        }

        echo "Assessment Class permissions created and assigned to Super Admin.\n";
    }
}