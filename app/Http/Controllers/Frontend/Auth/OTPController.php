<?php

namespace App\Http\Controllers\Frontend\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\Auth\VerifyOTPRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class OTPController extends Controller
{
    public function resendOtp(Request $request)
    {
        $user = $request->user();
        // Prevent spam requests if OTP is still valid
        if ($user->email_otp_expired_at && $user->email_otp_expired_at > now()) {
            return back()->with(['status' => __('auth.otp.already_sent')]);
        }
        // Send a new OTP
        $user->sendOTP();
        return back()->with(['status' => __('auth.otp.otp_sent')]);
    }
    
    public function verifyOTP(VerifyOTPRequest $request) : RedirectResponse
    {
        $user = auth()->user();
        $user->update(
            array_combine($this->OTPVerifiedFields(), $this->OTPVerifiedValues())
        );
        return redirect(route('home'));
    }

    public function OTPVerifiedFields()
    {
        return ['email_otp', 'email_otp_expired_at', 'email_verified_at', 'email'];
    }

    public function OTPVerifiedValues()
    {
        return [null, null, now(), request()->email];
    }
}
