<?php

declare(strict_types=1);

use App\Http\Controllers\Frontend\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Frontend\Auth\NewPasswordController;
use App\Http\Controllers\Frontend\Auth\PasswordResetLinkController;
use App\Http\Controllers\Frontend\Auth\RegisteredUserController;
use App\Http\Controllers\Frontend\ContactUsController;
use App\Http\Controllers\Frontend\ContentPageController;
use App\Http\Controllers\Frontend\FAQController;
use App\Http\Controllers\Frontend\HomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::controller(RegisteredUserController::class)->group(function () {
    Route::get('register', 'create')->name('register');
    Route::post('register', 'store');
});

Route::controller(AuthenticatedSessionController::class)->group(function () {
    Route::get('login', 'create')->name('login');
    Route::post('login', 'store');
});

Route::controller(PasswordResetLinkController::class)->group(function () {
    Route::get('forgot-password', 'create')->name('password.request');
    Route::post('forgot-password', 'store')->name('password.email');
});

Route::controller(NewPasswordController::class)->group(function () {
    Route::get('reset-password/{token}', 'create')->name('password.reset');
    Route::post('reset-password', 'store')->name('password.store');
});

Route::prefix('contact-us')->controller(ContactUsController::class)->group(function () {
    Route::get('/', 'index')->name('contact-us.index');
    Route::post('/store', 'store')->name('contact-us.store');
});

Route::get('faqs', [FAQController::class, 'index'])->name('faqs');
Route::get('privacy-policy', [ContentPageController::class, 'privacyPolicy'])->name('privacy-policy');
Route::get('terms-and-conditions', [ContentPageController::class, 'termsAndConditions'])->name('terms-and-conditions');
