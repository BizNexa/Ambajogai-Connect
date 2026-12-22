<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BuySellController;
use App\Http\Controllers\Api\ContentDiscoveryController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\ModerationController;
use App\Http\Controllers\Api\NewsController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PropertiesController;
use App\Http\Controllers\Api\TagController;
use Illuminate\Support\Facades\Route;

Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('google-post', [AuthController::class, 'googlePost'])->middleware('throttle:5,1');

Route::post('password/forgot', [PasswordResetController::class, 'forgot'])->middleware('throttle:5,1');
Route::post('password/verify', [PasswordResetController::class, 'verify'])->middleware('throttle:5,1');
Route::post('password/reset', [PasswordResetController::class, 'reset'])->middleware('throttle:5,1');

Route::get('home', [ContentDiscoveryController::class, 'home']);
Route::get('search', [ContentDiscoveryController::class, 'search']);
Route::get('tags', [TagController::class, 'index']);

Route::get('all-news/{tag?}', [NewsController::class, 'allNews']);
Route::get('all-offers', [OfferController::class, 'allOffers']);
Route::get('all-events', [EventController::class, 'allEvents']);
Route::get('all-jobs', [JobController::class, 'allJobs']);
Route::get('all-properties/{location?}/{type?}', [PropertiesController::class, 'allProperties']);
Route::get('all-buy-sell', [BuySellController::class, 'allBuySell']);

$contentResources = [
    'news' => NewsController::class,
    'offers' => OfferController::class,
    'events' => EventController::class,
    'jobs' => JobController::class,
    'properties' => PropertiesController::class,
    'buy-sell' => BuySellController::class,
];

foreach ($contentResources as $uri => $controller) {
    Route::apiResource($uri, $controller)->only(['index', 'show']);
}

Route::middleware(['auth:api', 'throttle:30,1'])->group(function () use ($contentResources) {
    Route::get('user', [AuthController::class, 'user']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('change-password', [AuthController::class, 'changePassword']);
    Route::get('profile', [ProfileController::class, 'show']);
    Route::patch('profile', [ProfileController::class, 'update']);
    Route::patch('user/profile', [ProfileController::class, 'update']);

    foreach ($contentResources as $uri => $controller) {
        Route::apiResource($uri, $controller)->only(['store', 'update', 'destroy']);
    }

    Route::patch('admin/moderation/{type}/{id}', [ModerationController::class, 'update'])
        ->middleware('throttle:15,1');
});
