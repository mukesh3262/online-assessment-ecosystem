<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoleRequest;
use App\Http\Resources\Admin\RoleResource;
use App\Models\Permission;
use App\Models\Role;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\Role\FilterPipeline;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class RoleController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('role edit');

        $permissions = app(Pipeline::class)
            ->send(
                Role::excludeDefaultRoles()
                    ->withCount([
                        'users as no_of_sub_admins',
                    ])
            )
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return inertia('Admin/Role/List', [
            'roles' => RoleResource::collection($permissions),
            'pagination' => $permissions->toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('role add');

        // Modules to exclude from role permissions
        $excludedModules = [
            'Import Monitoring',
            'Chapters',
            'Progress Tracking',
            'Question Import Recovery',
            'Banners'
        ];

        $permissions = Permission::restrictByRole()->get()
            ->filter(fn($permission) => !in_array($permission['module_name'], $excludedModules))
            ->map(fn($permission) => [
                'value' => $permission['name'],
                'label' => $permission['permission_label'],
                'module' => $permission['module_name']
            ])
            ->values() // Re-index array after filtering
            ->toArray();

        return inertia('Admin/Role/AddEdit', [
            'permissions' => $permissions,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(RoleRequest $request): RedirectResponse
    {
        $this->authorize('role add');
        try {
            DB::transaction(function () use ($request) {
                $role = Role::create($request->validated());

                $role->syncPermissions($request->permissions);
            });

            return to_route('admin.roles.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.created', ['entity' => 'Role']),
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function edit(Role $role): InertiaResponse
    {
        $this->authorize('role edit');

        // Modules to exclude from role permissions
        $excludedModules = [
            'Import Monitoring',
            'Chapters',
            'Progress Tracking',
            'Question Import Recovery',
            'Banners'
        ];

        $permissions = Permission::restrictByRole()->get()
            ->filter(fn($permission) => !in_array($permission['module_name'], $excludedModules))
            ->map(fn($permission) => [
                'value' => $permission['name'],
                'label' => $permission['permission_label'],
                'module' => $permission['module_name']
            ])
            ->values() // Re-index array after filtering
            ->toArray();

        $attachedPermissions = $role->permissions
            ->pluck('name')
            ->toArray();

        return inertia('Admin/Role/AddEdit', [
            'role' => new RoleResource($role),
            'permissions' => $permissions,
            'attachedPermissions' => $attachedPermissions,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(RoleRequest $request, Role $role): RedirectResponse
    {
        $this->authorize('role edit');

        try {
            DB::transaction(function () use ($role, $request) {
                $role->update($request->validated());

                $role->syncPermissions($request->permissions);
            });

            return to_route('admin.roles.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Role']),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function destroy(Role $role): RedirectResponse
    {
        $this->authorize('role delete');

        try {
            $role->delete();

            return to_route('admin.roles.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.deleted', ['entity' => 'Role']),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function changeStatus(Role $role): RedirectResponse
    {
        $this->authorize('role edit');

        // Inactive all the sub-admins of this role
        if ($role->is_active)  $role->users()->update(['is_active' => false]);

        $role->update(['is_active' => ! $role->is_active]);

        return back()
            ->with([
                'success' => [
                    'dialog_type' => 'confirm', // info | confirm
                    'message' => __('basecode/admin.updated', ['entity' => 'Status']),
                ],
                'uuid' => Str::uuid(),
            ]);
    }
}
