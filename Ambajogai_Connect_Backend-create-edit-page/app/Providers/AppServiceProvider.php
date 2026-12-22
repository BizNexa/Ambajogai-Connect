<?php

namespace App\Providers;

use App\Models\BuySell;
use App\Models\Event;
use App\Models\Job;
use App\Models\News;
use App\Models\Offer;
use App\Models\Properties;
use App\Policies\OwnedContentPolicy;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;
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
        foreach ([News::class, Offer::class, Event::class, Job::class, Properties::class, BuySell::class] as $model) {
            Gate::policy($model, OwnedContentPolicy::class);
        }

        Validator::extend('base64', function ($attribute, $value, $parameters, $validator) {
            // This regex checks for a valid base64 string
            return preg_match('%^[a-zA-Z0-9/+]*={0,2}$%', $value);
        });
    }
}
