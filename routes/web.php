<?php

use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AppointmentsController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\RecordsController;
use App\Http\Controllers\SettingsController;
use App\Http\Middleware\RequireEditAccess;
use App\Http\Middleware\RequireProjectRole;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Splash'))->name('splash');
Route::get('/media/{id}', [MediaController::class, 'show'])->whereNumber('id')->name('media');

Route::middleware('guest')->group(function () {
    Route::get('/login', fn () => Inertia::render('Login'))->name('login');
    Route::post('/login', [AdminAuthController::class, 'login'])->middleware('throttle:10,1');
});

Route::middleware(['auth', RequireProjectRole::class.':admin'])->group(function () {
    Route::post('/logout', [AdminAuthController::class, 'logout']);

    // Everyone (including view-only admins) can look at these pages.
    Route::get('/dashboard', [AppointmentsController::class, 'dashboard'])->name('dashboard');
    Route::get('/appointments', [AppointmentsController::class, 'index'])->name('appointments');
    Route::get('/appointments/{id}', [AppointmentsController::class, 'show'])->whereNumber('id')->name('appointments.show');
    Route::get('/history', [RecordsController::class, 'history'])->name('history');
    Route::get('/customers', [RecordsController::class, 'customers'])->name('customers');
    Route::get('/services', [CatalogController::class, 'services'])->name('services');
    Route::get('/gallery', [CatalogController::class, 'gallery'])->name('gallery');
    Route::get('/settings', [SettingsController::class, 'index'])->name('settings');
    Route::patch('/settings/password', [SettingsController::class, 'password']);

    // Only full-access admins can change data.
    Route::middleware(RequireEditAccess::class)->group(function () {
        Route::patch('/appointments/{id}', [AppointmentsController::class, 'update'])->whereNumber('id');
        Route::delete('/appointments/{id}', [AppointmentsController::class, 'destroy'])->whereNumber('id');

        Route::post('/services', [CatalogController::class, 'saveService']);
        Route::post('/services/{id}', [CatalogController::class, 'saveService'])->whereNumber('id');
        Route::delete('/services/{id}', [CatalogController::class, 'deleteService'])->whereNumber('id');

        Route::post('/gallery', [CatalogController::class, 'savePhoto']);
        Route::post('/gallery/{id}', [CatalogController::class, 'savePhoto'])->whereNumber('id');
        Route::delete('/gallery/{id}', [CatalogController::class, 'deletePhoto'])->whereNumber('id');

        // Owner-only actions (the controller checks is_super).
        Route::patch('/settings/business', [SettingsController::class, 'business']);
        Route::post('/settings/admins', [SettingsController::class, 'addAdmin']);
        Route::delete('/settings/admins/{id}', [SettingsController::class, 'removeAdmin'])->whereNumber('id');
    });
});