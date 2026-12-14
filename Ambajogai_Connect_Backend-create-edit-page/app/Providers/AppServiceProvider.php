<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Validator;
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
        Validator::extend('base64', function ($attribute, $value, $parameters, $validator) {
            // This regex checks for a valid base64 string
            return preg_match('%^[a-zA-Z0-9/+]*={0,2}$%', $value);
        });
    }
}
