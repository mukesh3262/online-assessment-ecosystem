<?php

declare(strict_types=1);

namespace App\Http\Controllers\Frontend\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\Auth\RegisterRequest;
use App\Models\Country;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Response as InertiaResponse;

class RegisteredUserController extends Controller
{
    public function create(): InertiaResponse
    {
        $countries = Country::select('code', 'isd_code')
            ->get()
            ->map(fn($country) => ['label' => "{$country->code}", 'value' => $country->code, 'isd_code' => $country->isd_code])
            ->toArray();
        return inertia('Frontend/Auth/Register', compact('countries'));
    }

    public function store(RegisterRequest $request): RedirectResponse
    {
        $user = User::create([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'isd_code' => $request->isd_code,
            'mobile' => $request->mobile,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        Auth::login($user);

        return redirect(route('complete-profile', absolute: false));
    }
}
