<?php

declare(strict_types=1);

namespace App\Http\Controllers\Frontend;

use App\Enum\AssessmentClassEnum;
use App\Helpers\Helper;
use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\Auth\CompleteProfileRequest;
use App\Http\Requests\ProfileUpdateRequest;
use App\Models\Country;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Response as InertiaResponse;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function completeProfileView(Request $request): InertiaResponse
    {
        $assessmentClasses = AssessmentClassEnum::toArray();
        return inertia('Frontend/Auth/CompleteProfile', compact('assessmentClasses'));
    }

    public function completeProfileStore(CompleteProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->update([
            'assessment_class' => $request->grade_or_class,
            'school_name' => $request->school_or_institude,
        ]);
        
        // Send OTP using the reusable method
        $user->sendOTP();
        
        return to_route('verification.notice');
    }
    
    public function edit(Request $request): InertiaResponse
    {
        $countries = Country::select('code', 'isd_code')
            ->get()
            ->map(fn($country) => ['label' => "{$country->code}", 'value' => $country->code, 'isd_code' => $country->isd_code])
            ->toArray();
        $assessmentClasses = AssessmentClassEnum::toArray();
            
        return inertia('Frontend/Profile/Edit', [
            'countries' => $countries,
            'assessmentClasses' => $assessmentClasses
        ]);
    }

    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validatedData = $request->validated();
    
        // Preserve existing profile photo if no new file is uploaded
        $existingPhoto = $user->profile_photo;
        $newPhoto = $request->file('profile_photo');
    
        // Remove 'profile_photo' from validated data to prevent overwriting with NULL
        unset($validatedData['profile_photo']); 
    
        // Update user details except for profile photo
        $user->fill($validatedData);
    
        // Reset email verification if email is changed
        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }
    
        // Handle profile photo upload only if a new file is provided
        if ($newPhoto) {
            // Remove existing profile photo if it exists
            if ($existingPhoto) {
                Storage::delete("user/{$existingPhoto}");
            }
            // Upload new photo and update user record
            $filename = uniqid('avatar') . '.' . $request->profile_photo->getClientOriginalExtension();
            Storage::put("user/{$filename}", $request->profile_photo->getContent());
            $user->profile_photo = $filename;
        }
    
        // Save user data
        $user->save();
    
        return to_route('profile.edit');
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
