<?php

declare(strict_types=1);

namespace App\Http\Controllers\Frontend\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Response as InertiaResponse;

class ChangePasswordController extends Controller
{
    /**
     * Show the forced password change form.
     */
    public function show(): InertiaResponse
    {
        return inertia('Frontend/Auth/ChangePassword', [
            'message' => session('message')
        ]);
    }

    /**
     * Handle the password change request.
     */
    public function update(Request $request): RedirectResponse
    {
        $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = Auth::user();
        
        $user->update([
            'password' => Hash::make($request->password),
            'must_change_password' => false, // Remove the requirement
        ]);

        return redirect()->route('home')
            ->with('success', 'Password changed successfully! You can now continue using the application.');
    }
}
