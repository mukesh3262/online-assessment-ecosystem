<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\AssessmentClassEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserRequest;
use App\Http\Resources\Admin\UserResource;
use App\Http\Resources\Shared\PersonalAccessTokenResource;
use App\Models\User;
use App\Notifications\StudentCredentialsNotification;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\User\FilterPipeline;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class UserController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('user list');

        $users = app(Pipeline::class)
            ->send(User::query())
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return inertia('Admin/User/List', [
            'users' => UserResource::collection($users),
            'pagination' => $users->toArray(),
            'assessmentClasses' => AssessmentClassEnum::toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('user add');

        return inertia('Admin/User/AddEdit', [
            'assessmentClass' => AssessmentClassEnum::toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(UserRequest $request): RedirectResponse
    {
        $this->authorize('user add');

        try {
            DB::beginTransaction();

            $updateData = $request->validated();
            
            // Generate temporary password
            $password = Str::password(8);
            $updateData['password'] = bcrypt($password);
            $updateData['must_change_password'] = true;
            $updateData['email_verified_at'] = now(); // Mark as verified since admin created

            if ($request->hasFile('profile_photo')) {
                $filename = uniqid('avatar') . '.' . $request->profile_photo->getClientOriginalExtension();
                Storage::put("user/{$filename}", $request->profile_photo->getContent());

                $updateData['profile_photo'] = $filename;
            }

            $user = User::create($updateData);

            DB::commit();

            // Send credentials email to student
            $user->notify(
                new StudentCredentialsNotification(
                    $user->full_name,
                    $user->email,
                    $password
                )
            );

            return to_route('admin.users.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.created', ['entity' => 'Student']) . ' Credentials have been sent via email.',
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (Throwable $th) {
            DB::rollBack();
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function show(User $user): InertiaResponse
    {
        $this->authorize('user view');

        return inertia('Admin/User/Detail', [
            'user' => new UserResource($user),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(User $user): InertiaResponse
    {
        $this->authorize('user edit');

        return inertia('Admin/User/AddEdit', [
            'user' => $user,
            'assessmentClass' => AssessmentClassEnum::toArray(),
            'selectedAssessmentClass' => AssessmentClassEnum::getValue($user->assessment_class),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(UserRequest $request, User $user): RedirectResponse
    {
        $this->authorize('user edit');
        try {
            $updateData = $request->validated();
            $updateData['profile_photo'] = $user->profile_photo;
            if ($request->hasFile('profile_photo')) {
                // Remove previous profile photo
                Storage::delete("user/{$user->profile_photo}");

                // Upload new profile photo
                $filename = uniqid('avatar') . '.' . $request->profile_photo->getClientOriginalExtension();
                Storage::put("user/{$filename}", $request->profile_photo->getContent());

                $updateData['profile_photo'] = $filename;
            }

            $user->fill($updateData);
            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }
            $user->save();

            return to_route('admin.users.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Student']),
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

    public function changeStatus(Request $request, User $user): RedirectResponse
    {
        $this->authorize('user edit');

        // Debug logging
        \Log::info("User status change requested", [
            'user_id' => $user->id,
            'user_uuid' => $user->uuid,
            'current_status' => $user->is_active,
            'request_method' => $request->method(),
            'request_url' => $request->url()
        ]);

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with([
            'success' => [
                'dialog_type' => 'confirm', // info | confirm
                'message' => __('basecode/admin.changed', ['Entity' => 'Status']),
            ],
            'uuid' => Str::uuid(),
        ]);
    }
}
