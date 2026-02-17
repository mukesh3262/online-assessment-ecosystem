<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Helpers\Helper;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;

class PermissionsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Schema::disableForeignKeyConstraints();
        Permission::truncate();
        Schema::enableForeignKeyConstraints();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $superAdminPermissions = Helper::getPermissions(Role::ROLE_SUPER_ADMIN);
        $developerPermissions = Helper::getPermissions(Role::ROLE_DEVELOPER);

        $permissions = $superAdminPermissions->merge($developerPermissions)->unique('name')->values();

        $permissionsToBeAdded = [];
        foreach ($permissions as $permission) {
            $permissionsToBeAdded[] = ['name' => $permission['name'], 'module_name' => $permission['module_name'], 'permission_label' => $permission['permission_label'], 'guard_name' => 'admin', 'created_at' => now(), 'updated_at' => now()];
        }

        Permission::insert($permissionsToBeAdded);
    }
}
