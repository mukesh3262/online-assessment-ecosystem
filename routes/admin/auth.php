<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Admin\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Admin\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Admin\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Admin\Auth\PasswordController;
use App\Http\Controllers\Admin\Auth\VerifyEmailController;
use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\ChapterController;
use App\Http\Controllers\Admin\ContentPageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExamController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\HelpAndSupportController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\ProfileController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\QuestionUploadController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\SiteSettingController;
use App\Http\Controllers\Admin\SubjectController;
use App\Http\Controllers\Admin\AssessmentClassController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::get('dashboard', DashboardController::class)->name('dashboard');

Route::controller(DashboardController::class)->group(function () {
    Route::match(['GET', 'POST'], 'dashboard/exams', 'fetchExams')->name('dashboard.exams');
    Route::match(['GET', 'POST'], 'dashboard/user-stats', 'getUserStats')->name('dashboard.user-stats');
    Route::match(['GET', 'POST'], 'dashboard/activities', 'getRecentActivities')->name('dashboard.activities');
});

Route::controller(UserController::class)->group(function () {
    Route::match(['GET', 'POST'], 'users', 'index')->name('users.index');
    Route::get('users/create', 'create')->name('users.create');
    Route::post('users/store', 'store')->name('users.store');
    Route::get('users/{user}', 'show')->name('users.show');
    Route::get('users/{user}/edit', 'edit')->name('users.edit');
    Route::post('users/{user}', 'update')->name('users.update');
    Route::delete('users/{user}', 'destroy')->name('users.destroy');
    Route::match(['PUT', 'POST'], 'users/status/{user}', 'changeStatus')->name('users.change-status');
});

Route::controller(ReportController::class)->group(function () {
    Route::match(['GET', 'POST'], 'reports', 'index')->name('reports.index');
    Route::post('reports/students/export', 'exportStudents')->name('reports.students.export');
    Route::post('reports/exams/export', 'exportExams')->name('reports.exams.export');
});

Route::controller(HelpAndSupportController::class)->group(function () {
    Route::post('supports/mark-as-read', 'markAsRead')->name('supports.markAsRead');
    Route::match(['GET', 'POST'], 'supports', 'index')->name('supports.index');
    Route::get('supports/{contact}', 'show')->name('supports.show');
    Route::get('supports/{contact}/edit', 'edit')->name('supports.edit');
    Route::post('supports/{contact}', 'update')->name('supports.update');
    Route::delete('supports/{contact}', 'destroy')->name('supports.destroy');
});

Route::controller(ExamController::class)->group(function () {
    Route::match(['GET', 'POST'], 'exams', 'index')->name('exams.index');
    Route::post('exams/change-all-exams-status', 'changeAllExamsStatus')->name('exams.changeAllExamsStatus');
    Route::post('exams/delete-all-exams', 'deleteAllExams')->name('exams.deleteAllExams');
    Route::post('exams/questions', 'getQuestions')->name('exams.questions.list');
    Route::post('exams/students', 'getStudents')->name('exams.students.list');
    Route::get('exams/create', 'create')->name('exams.create');
    Route::post('exams/store', 'store')->name('exams.store');
    Route::get('exams/{exam}/edit', 'edit')->name('exams.edit');
    Route::post('exams/{exam}', 'update')->name('exams.update');
    Route::delete('exams/{exam}', 'destroy')->name('exams.destroy');
    Route::match(['GET', 'POST'], 'exams/details/{exam}', 'show')->name('exams.show');
    Route::post('exams/verification/{exam}', 'changeVerificationStatus')->name('exams.change-verification-status');
    Route::get('exams/question-paper/{exam}', 'viewQuestionPaper')->name('exams.question-paper');
    Route::post('/exams/{exam}/unlock', 'unlock')->name('exams.unlock');
    Route::post('exams/{exam}/histories', 'getExamHistories')->name('exams.histories.list');
    Route::post('exams/{exam}/duplicate', 'duplicate')->name('exams.duplicate');
});

Route::controller(QuestionController::class)->group(function () {
    Route::match(['GET', 'POST'], 'questions', 'index')->name('questions.index');
    Route::post('questions/export', 'export')->name('questions.export');
    Route::post('questions/change-all-questions-status', 'changeAllQuestionsStatus')->name('questions.changeAllQuestionsStatus');
    Route::post('questions/delete-all-questions', 'deleteAllQuestions')->name('questions.deleteAllQuestions');
    Route::put('questions/status/{question}', 'changeStatus')->name('questions.change-status');
    Route::post('questions/verification/{question}', 'changeVerificationStatus')->name('questions.change-verification-status');
    Route::get('questions/create', 'create')->name('questions.create');
    Route::get('questions/test-enhanced-editor', 'testEnhancedEditor')->name('questions.test-enhanced-editor');
    Route::get('questions/test-advanced-editor', 'testAdvancedEditor')->name('questions.test-advanced-editor');
    Route::get('questions/simple-test', 'simpleTest')->name('questions.simple-test');
    Route::post('questions/store', 'store')->name('questions.store');
    Route::get('questions/{question}', 'show')->name('questions.show');
    Route::get('questions/{question}/edit', 'edit')->name('questions.edit');
    Route::post('questions/{question}', 'update')->name('questions.update');
    Route::delete('questions/{question}', 'destroy')->name('questions.destroy');
    Route::get('questions/{question}/duplicate', 'duplicate')->name('questions.duplicate');
});

Route::controller(QuestionUploadController::class)->group(function () {
    Route::match(['GET', 'POST'], 'uploads', 'index')->name('uploads.index');
    Route::get('uploads/create', 'create')->name('uploads.create');
    Route::post('uploads/store', 'store')->name('uploads.store');
    Route::get('uploads/download-sample-csv', 'download')->name('uploads.download');
    Route::post('uploads/pre-validate', 'preValidate')->name('uploads.pre-validate');
    Route::post('uploads/fix-csv', 'fixCsv')->name('uploads.fix-csv');
    Route::get('uploads/{upload}', 'show')->name('uploads.show');
    Route::get('uploads/{upload}/progress', 'progress')->name('uploads.progress');
    Route::post('uploads/{upload}/retry', 'retry')->name('uploads.retry');
    Route::delete('uploads/{upload}', 'destroy')->name('uploads.destroy');
});

Route::controller(ContentPageController::class)->group(function () {
    Route::match(['GET', 'POST'], 'content-pages', 'index')->name('content-pages.index');
    Route::put('content-pages/status/{content_page}', 'changeStatus')->name('content-pages.change-status');
    Route::get('content-pages/create', 'create')->name('content-pages.create');
    Route::post('content-pages/store', 'store')->name('content-pages.store');
    Route::get('content-pages/{content_page}', 'show')->name('content-pages.show');
    Route::get('content-pages/{content_page}/edit', 'edit')->name('content-pages.edit');
    Route::patch('content-pages/{content_page}', 'update')->name('content-pages.update');
    Route::delete('content-pages/{content_page}', 'destroy')->name('content-pages.destroy');
});

Route::controller(FaqController::class)->group(function () {
    Route::match(['GET', 'POST'], 'faqs', 'index')->name('faqs.index');
    Route::put('faqs/status/{faq}', 'changeStatus')->name('faqs.change-status');
    Route::get('faqs/create', 'create')->name('faqs.create');
    Route::post('faqs/store', 'store')->name('faqs.store');
    Route::get('faqs/{faq}', 'show')->name('faqs.show');
    Route::get('faqs/{faq}/edit', 'edit')->name('faqs.edit');
    Route::patch('faqs/{faq}', 'update')->name('faqs.update');
    Route::delete('faqs/{faq}', 'destroy')->name('faqs.destroy');
});

Route::controller(BannerController::class)->group(function () {
    Route::match(['GET', 'POST'], 'banners', 'index')->name('banners.index');
    Route::put('banners/status/{banner}', 'changeStatus')->name('banners.change-status');
    Route::get('banners/create', 'create')->name('banners.create');
    Route::post('banners/store', 'store')->name('banners.store');
    Route::get('banners/{banner}', 'show')->name('banners.show');
    Route::get('banners/{banner}/edit', 'edit')->name('banners.edit');
    Route::post('banners/{banner}', 'update')->name('banners.update');
    Route::delete('banners/{banner}', 'destroy')->name('banners.destroy');
});

Route::controller(PermissionController::class)->group(function () {
    Route::match(['GET', 'POST'], 'permissions', 'index')->name('permissions.index');
    Route::get('permissions/create', 'create')->name('permissions.create');
    Route::post('permissions/store', 'store')->name('permissions.store');
    Route::get('permissions/{permission}/edit', 'edit')->name('permissions.edit');
    Route::patch('permissions/{permission}', 'update')->name('permissions.update');
    Route::delete('permissions/{permission}', 'destroy')->name('permissions.destroy');
});

Route::controller(RoleController::class)->group(function () {
    Route::match(['GET', 'POST'], 'roles', 'index')->name('roles.index');
    Route::put('roles/status/{role}', 'changeStatus')->name('roles.change-status');
    Route::get('roles/create', 'create')->name('roles.create');
    Route::post('roles/store', 'store')->name('roles.store');
    Route::get('roles/{role}/edit', 'edit')->name('roles.edit');
    Route::patch('roles/{role}', 'update')->name('roles.update');
    Route::delete('roles/{role}', 'destroy')->name('roles.destroy');
});

Route::controller(AdminController::class)->group(function () {
    Route::match(['GET', 'POST'], 'admins', 'index')->name('admins.index');
    Route::put('admins/status/{admin}', 'changeStatus')->name('admins.change-status');
    Route::get('admins/create', 'create')->name('admins.create');
    Route::post('admins/store', 'store')->name('admins.store');
    Route::get('admins/{admin}', 'show')->name('admins.show');
    Route::get('admins/{admin}/edit', 'edit')->name('admins.edit');
    Route::patch('admins/{admin}', 'update')->name('admins.update');
    Route::delete('admins/{admin}', 'destroy')->name('admins.destroy');
});

Route::controller(SettingController::class)->prefix('setting/')->name('setting.')->group(function () {
    Route::get('smtp', 'smtpView')->name('smtp');
    Route::patch('smtp/update', 'updateSmtpSetting')->name('smtp.update');

    Route::match(['get', 'post'], 'seeder', 'seederView')->name('seeder');
    Route::post('seeder/execute', 'executeSeeder')->name('seeder.execute');
});

Route::controller(SiteSettingController::class)->prefix('site-settings')->name('site-settings.')->group(function () {
    Route::get('/', 'index')->name('index');
    Route::post('update', 'update')->name('update');
});

Route::controller(ProfileController::class)->group(function () {
    Route::get('profile', 'show')->name('profile.show');
    Route::get('profile/edit', 'edit')->name('profile.edit');
    Route::post('profile', 'update')->name('profile.update');
    Route::delete('profile', 'destroy')->name('profile.destroy');
});

Route::controller(PasswordController::class)->group(function () {
    Route::get('password', 'show')->name('password.show');
    Route::put('password', 'update')->name('password.update');
});

Route::get('verify-email', EmailVerificationPromptController::class)
    ->name('verification.notice');

Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');

Route::post('email/verification-notification', EmailVerificationNotificationController::class)
    ->middleware('throttle:6,1')
    ->name('verification.send');

Route::controller(ConfirmablePasswordController::class)->group(function () {
    Route::get('confirm-password', 'show')->name('password.confirm');
    Route::post('confirm-password', 'store');
});

Route::controller(AuthenticatedSessionController::class)->group(function () {
    Route::post('logout', 'destroy')->name('logout');
});

Route::resource('subjects', SubjectController::class)->only([
    'index', 'create', 'store', 'show', 'edit', 'update', 'destroy',
]);

Route::resource('assessment-classes', AssessmentClassController::class)->only([
    'index', 'create', 'store', 'edit', 'update', 'destroy',
]);
Route::put('assessment-classes/status/{assessmentClass}', [AssessmentClassController::class, 'changeStatus'])
    ->name('assessment-classes.change-status');

Route::resource('chapters', ChapterController::class)->only([
    'index', 'create', 'store', 'show', 'edit', 'update', 'destroy',
]);
