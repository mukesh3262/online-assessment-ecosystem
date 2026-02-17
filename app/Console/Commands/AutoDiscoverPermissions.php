<?php

namespace App\Console\Commands;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Spatie\Permission\PermissionRegistrar;

class AutoDiscoverPermissions extends Command
{
    protected $signature = 'permissions:auto-discover {--force : Force update existing permissions}';
    protected $description = 'Automatically discover and create permissions from controller authorize() calls';

    public function handle()
    {
        $this->info('🔍 Scanning controllers for authorize() calls...');
        
        $permissions = $this->scanControllersForPermissions();
        $created = 0;
        $existing = 0;

        foreach ($permissions as $permissionData) {
            $permission = Permission::firstOrCreate(
                ['name' => $permissionData['name']],
                [
                    'module_name' => $permissionData['module'],
                    'permission_label' => $permissionData['label'],
                    'guard_name' => 'admin'
                ]
            );

            if ($permission->wasRecentlyCreated) {
                $created++;
                $this->line("✅ Created: {$permissionData['name']}");
            } else {
                $existing++;
            }
        }

        // Auto-assign all permissions to Super Admin
        $superAdmin = Role::where('name', 'Super Admin')->first();
        if ($superAdmin) {
            $superAdmin->syncPermissions(Permission::all());
            $this->info("🔗 Assigned all permissions to Super Admin");
        }

        // Clear permission cache
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $this->info("🎉 Permission discovery complete!");
        $this->table(['Status', 'Count'], [
            ['Created', $created],
            ['Existing', $existing],
            ['Total', $created + $existing]
        ]);
    }

    private function scanControllersForPermissions(): array
    {
        $permissions = [];
        $controllerPath = app_path('Http/Controllers/Admin');
        
        if (!File::exists($controllerPath)) {
            return $permissions;
        }

        $files = File::allFiles($controllerPath);
        
        foreach ($files as $file) {
            $content = File::get($file->getPathname());
            
            // Extract controller name
            preg_match('/class (\w+)Controller/', $content, $classMatches);
            $controllerName = $classMatches[1] ?? 'Unknown';
            
            // Find all authorize() calls
            preg_match_all('/\$this->authorize\([\'"]([^\'"]+)[\'"]\)/', $content, $matches);
            
            foreach ($matches[1] as $permission) {
                $module = $this->formatModuleName($controllerName);
                $label = $this->extractActionFromPermission($permission);
                
                $permissions[] = [
                    'name' => $permission,
                    'module' => $module,
                    'label' => $label,
                ];
            }
        }

        return array_unique($permissions, SORT_REGULAR);
    }

    private function formatModuleName(string $controllerName): string
    {
        // Convert CamelCase to Title Case with spaces
        $formatted = preg_replace('/([A-Z])/', ' $1', $controllerName);
        $formatted = trim($formatted);
        
        // Handle special cases
        $replacements = [
            'Question Upload' => 'Question Uploads',
            'Site Setting' => 'Site Settings',
            'Assessment Class' => 'Assessment Classes',
            'Help And Support' => 'Help & Support',
            'Import Monitoring' => 'Import Monitoring',
            'Progress Tracking' => 'Progress Tracking',
            'Question Import Recovery' => 'Question Import Recovery',
        ];

        return $replacements[$formatted] ?? $formatted . 's';
    }

    private function extractActionFromPermission(string $permission): string
    {
        $parts = explode(' ', $permission);
        $action = end($parts);
        
        return ucfirst($action);
    }
}