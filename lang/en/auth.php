<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Authentication Language Lines
    |--------------------------------------------------------------------------
    |
    | The following language lines are used during authentication for various
    | messages that we need to display to the user. You are free to modify
    | these language lines according to your application's requirements.
    |
    */

    'failed' => 'These credentials do not match our records.',
    'password' => 'The provided password is incorrect.',
    'throttle' => 'Too many login attempts. Please try again in :seconds seconds.',
    'account_inactive' => 'Your account is inactive.',
    'blacklisted_email_domain' => ':Attribute from this domain are blacklisted and cannot be used.',
    'email_already_yours' => 'The email entered is already belongs to you.',
    'mobile_already_yours' => 'The mobile number entered is already belongs to you.',
    'otp' => [
        'expired' => 'Your OTP has been expired. please request a new OTP.',
        'not_matched' => 'Wrong OTP was provided. Please provide correct OTP.',
        'sent' => 'Enter the One-time Password (OTP) that was Sent to :over',
        'verified' => 'Your OTP has been verified successfully.',
        'timed_out' => 'SMS cannot send. Timout reached.',
        'something_went_wrong' => 'Something goes wrong while sending OTP.',
        'already_sent' => 'OTP already sent. Please wait before requesting again',
        'otp_sent' => 'A new OTP has been sent to your email.',
    ],
    'too_many_attempts' => 'Too many attempts. Please try again in :seconds seconds.',
];
