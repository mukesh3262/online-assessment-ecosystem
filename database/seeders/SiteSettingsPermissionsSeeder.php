<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class SiteSettingsPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create site settings permissions
        $permissions = [
            'site setting list',
            'site setting add',
            'site setting edit',
            'site setting delete',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'admin',
            ]);
        }

        // Assign permissions to super admin role
        $superAdminRole = Role::where('name', 'super admin')
            ->where('guard_name', 'admin')
            ->first();

        if ($superAdminRole) {
            $superAdminRole->givePermissionTo($permissions);
            $this->command->info('Site settings permissions assigned to super admin role.');
        } else {
            $this->command->error('Super admin role not found!');
        }

        $this->command->info('Site settings permissions seeded successfully!');
    }
}