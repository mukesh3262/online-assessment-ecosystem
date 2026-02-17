<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Response as InertiaResponse;
use Illuminate\Support\Str;

class ProfileController extends Controller
{
    public function show(Request $request): InertiaResponse
    {
        return inertia('Admin/Profile/Show', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(Request $request): InertiaResponse
    {
        return inertia('Admin/Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $updateData = $request->validated();
        $updateData['profile_photo'] = $request->user()->profile_photo;
        if ($request->hasFile('profile_photo')) {
            // Remove previous profile photo
            if ($request->user()->profile_photo) {
                Storage::delete($request->user()->profile_photo);
            }

            // Upload new profile photo
            $filename = uniqid('avatar') . '.' . $request->profile_photo->getClientOriginalExtension();
            Storage::put($filename, $request->profile_photo->getContent());

            $updateData['profile_photo'] = $filename;
        }

        $request->user()->fill($updateData);

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return to_route('admin.profile.show')->with([
            'success' => [
                'dialog_type' => 'info', // info | confirm
                'message' => __('basecode/admin.updated', ['entity' => 'Profile']),
                'uuid' => Str::uuid(),
            ],
        ]);
    }

    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
