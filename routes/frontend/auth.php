<?php

declare(strict_types=1);

use App\Http\Controllers\Frontend\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Frontend\Auth\ChangePasswordController;
use App\Http\Controllers\Frontend\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Frontend\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Frontend\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Frontend\Auth\OTPController;
use App\Http\Controllers\Frontend\Auth\PasswordController;
use App\Http\Controllers\Frontend\ExamController;
use App\Http\Controllers\Frontend\HomeController;
use App\Http\Controllers\Frontend\NotificationController;
use App\Http\Controllers\Frontend\ProfileController;
use App\Http\Controllers\Frontend\ResultRankController;
use Illuminate\Support\Facades\Route;

Route::get('dashboard', function () {
    return inertia('Frontend/Dashboard');
})->middleware('verified')->name('dashboard');

Route::post('global-search',[HomeController::class,'globalSearch'])->name('global-search');

Route::controller(ProfileController::class)->group(function () {
    Route::get('complete-profile', 'completeProfileView')->name('complete-profile');
    Route::post('complete-profile', 'completeProfileStore');
    Route::get('profile', 'edit')->name('profile.edit');
    Route::post('profile', 'update')->name('profile.update');
    Route::delete('profile', 'destroy')->name('profile.destroy');
});

Route::put('password', PasswordController::class)->name('password.update');

Route::controller(ChangePasswordController::class)->group(function () {
    Route::get('change-password', 'show')->name('password.change');
    Route::put('change-password', 'update')->name('password.change.update');
});

Route::controller(ConfirmablePasswordController::class)->group(function () {
    Route::get('confirm-password', 'show')->name('password.confirm');
    Route::post('confirm-password', 'store');
});

Route::get('verify-email', EmailVerificationPromptController::class)->name('verification.notice');
Route::post('verify-otp', [OTPController::class, 'verifyOTP'])->name('verify-otp');
Route::post('resend-otp', [OTPController::class, 'resendOTP'])->name('resend-otp');

Route::prefix('exams')->controller(ExamController::class)->group(function () {
    // ✅ Most specific routes first
    Route::get('{type}/submitted/{exam}', 'submitted')->name('exams.submitted');
    Route::post('submit/{exam}', 'submit')->name('exams.submit');
    Route::post('store-answer/{exam}', 'storeAnswer')->name('exams.store-answer');
    Route::get('{type}/attempt/{exam}', 'attempt')->name('exams.attempt');
    Route::post('tab-change/{exam}', 'updateTabChangeCount')->name('exams.tab-change');
    // ✅ More generic routes after
    Route::get('{type}/{exam}', 'details')->name('exams.details')->withoutMiddleware('auth');
    Route::match(['GET', 'POST'], '{type}', 'index')->name('exams.index')->withoutMiddleware('auth');
});

// Server-authoritative exam timing routes
Route::prefix('exam-time')->controller(\App\Http\Controllers\Frontend\ExamTimeController::class)->group(function () {
    Route::get('status/{exam}', 'getExamTimeStatus')->name('exam-time.status');
    Route::post('force-submit/{exam}', 'forceSubmitIfExpired')->name('exam-time.force-submit');
});

Route::match(['GET', 'POST'],'result-and-rank',[ResultRankController::class,'index'])->name('result-and-rank');
Route::get('result-details/{examAttendee}',[ResultRankController::class,'resultDetails'])->name('result-details');
Route::get('score-card/{examAttendee}',[ResultRankController::class,'scoreCard'])->name('score-card');

Route::prefix('notifications')->controller(NotificationController::class)->group(function () {
    Route::get('/', 'index')->name('notification.index');
    Route::get('mark-all-read', 'markAllRead')->name('notification.mark-all-read');
    Route::get('show/{notification}', 'show')->name('notification.show');
});

Route::controller(AuthenticatedSessionController::class)->group(function () {
    Route::post('logout', 'destroy')->name('logout');
});

Route::get('notifications-test', function() {
    return inertia('Frontend/Notifications/Bkp-List');
})->name('notifications-test')->withoutMiddleware('auth');
