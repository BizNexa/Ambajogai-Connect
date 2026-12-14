<?php


use App\Http\Controllers\Api\BuySellController;
use App\Http\Controllers\Api\EventController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NewsController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\PropertiesController;

Route::post('login', [AuthController::class, 'login']);
Route::post('register', [AuthController::class, 'register']);
Route::middleware('api')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('/news/{filter?}', [NewsController::class, 'index']);
    Route::resource('news', NewsController::class);
    Route::resource('offers', OfferController::class);
    Route::resource('events', EventController::class);
    Route::resource('jobs', JobController::class);
    Route::resource('properties', PropertiesController::class);
    Route::resource('buy-sell', BuySellController::class);
});

Route::get('all-news/{tag?}', [NewsController::class, 'allNews']);
Route::get('all-offers', [OfferController::class, 'allOffers']);
Route::get('all-events', [EventController::class, 'allEvents']);
Route::get('all-jobs', [JobController::class, 'allJobs']);
Route::get('all-properties/{location?}/{type?}', [PropertiesController::class, 'allProperties']);
Route::get('all-buy-sell', [BuySellController::class, 'allBuySell']);


