<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Response as InertiaResponse;
use Illuminate\Support\Str;

class PasswordController extends Controller
{
    public function show(Request $request): InertiaResponse
    {
        return inertia('Admin/Profile/Password', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return to_route('admin.password.show')->with([
            'success' => [
                'dialog_type' => 'info', // info | confirm
                'message' => __('basecode/admin.updated', ['entity' => 'Password']),
                'uuid' => Str::uuid(),
            ],
        ]);
    }
}
