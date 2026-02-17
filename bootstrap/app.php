<?php

declare(strict_types=1);

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Illuminate\Console\Scheduling\Schedule;

/*
|--------------------------------------------------------------------------
| Web Routes and Mappings
|--------------------------------------------------------------------------
|
| Here is where you can create and map Web related routes and it's files.
|
 */

if (! function_exists('mapWebRoutes')) {
    function mapWebRoutes(): void
    {
        Route::middleware('web')
            ->group(base_path('routes/web.php'));

        Route::middleware('web')
            ->group(base_path('routes/frontend/guest.php'));

        Route::middleware(['web', 'auth'])
            ->group(base_path('routes/frontend/auth.php'));
    }
}

/*
|--------------------------------------------------------------------------
| Admin Routes and Mappings
|--------------------------------------------------------------------------
|
| Here is where you can create and map Admin related routes and it's files.
|
 */
if (! function_exists('mapAdminRoutes')) {

    function mapAdminRoutes(): void
    {
        Route::middleware(['web', 'guest:admin'])
            ->prefix('admin')
            ->as('admin.')
            ->group(base_path('routes/admin/guest.php'));

        Route::middleware(['web', 'auth:admin'])
            ->prefix('admin')
            ->as('admin.')
            ->group(base_path('routes/admin/auth.php'));
    }
}

if (! function_exists('handleInertiaExceptions')) {
    function handleInertiaExceptions(Exceptions $exceptions): void
    {
        $exceptions->respond(function (SymfonyResponse $response, Throwable $exception, Request $request) {
            if (
                ! app()->environment(['local', 'testing']) &&
                in_array($response->getStatusCode(), [
                    SymfonyResponse::HTTP_INTERNAL_SERVER_ERROR,
                    SymfonyResponse::HTTP_SERVICE_UNAVAILABLE,
                    SymfonyResponse::HTTP_NOT_FOUND,
                    SymfonyResponse::HTTP_FORBIDDEN,
                ], true)
            ) {
                return inertia('Admin/Errors/Index', [
                    'status' => $response->getStatusCode(),
                    'error' => $exception?->getMessage() ?: __('basecode/admin.internal_server_error'),
                ])
                    ->toResponse($request)
                    ->setStatusCode($response->getStatusCode());
            } elseif ($response->getStatusCode() === SymfonyResponse::HTTP_FORBIDDEN) {
                return inertia('Admin/Dashboard', [
                    'error' => __('basecode/admin.forbidden'),
                ]);
            }

            return $response;
        });
    }
}

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
        then: function () {
            // Web Routes and Mappings
            mapWebRoutes();

            // API Routes and Mappings
            mapAdminRoutes();
        }
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(
            prepend: [
                // \App\Http\Middleware\SetGuardSessionCookie::class,
            ],
            append: [
                \App\Http\Middleware\CheckActiveUser::class,
                \App\Http\Middleware\HandleInertiaRequests::class,
                \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            ],
            replace: [],
        );

        $middleware->alias([
            'guest' => \App\Http\Middleware\RedirectIfAuthenticated::class,
            'auth' => \App\Http\Middleware\Authenticate::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule) {
        $schedule->command('command:exam-status-update')->everyMinute()->withoutOverlapping();
        $schedule->command('command:exam-ranks-update')->everyMinute()->withoutOverlapping();
        $schedule->command('command:exam-reminder')->everyMinute()->withoutOverlapping();

    })
    ->withExceptions(function (Exceptions $exceptions) {
        handleInertiaExceptions($exceptions);
    })->create();
