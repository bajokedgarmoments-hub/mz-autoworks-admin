<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Philippine time so booking dates and times are shown correctly.
        config(['app.timezone' => 'Asia/Manila']);
        date_default_timezone_set('Asia/Manila');
    }
}