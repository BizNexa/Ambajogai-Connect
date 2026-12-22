<?php

use App\Http\Controllers\Admin\BuySellController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\JobController;
use App\Http\Controllers\Admin\NewsController;
use App\Http\Controllers\Admin\OfferController;
use App\Http\Controllers\Admin\PropertyController;
use App\Http\Controllers\Admin\TagController;
use App\Http\Controllers\Admin\ModerationController;
use App\Http\Controllers\Auth\LoginController;

use Illuminate\Support\Facades\Route;

//Route::get('/', function () {
//    return redirect('/login');
//});

Route::get('login', [LoginController::class, 'login'])->name('login');
Route::post('login',  LoginController::class)->middleware('throttle:5,1');
Route::get('logout', [LoginController::class, 'logout'])->middleware('auth:web')->name('logout');
Route::group(['middleware' => ['auth:web', 'admin']], function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('moderation', [ModerationController::class, 'index'])->name('moderation.index');
    Route::patch('moderation/{type}/{id}', [ModerationController::class, 'update'])->name('moderation.update');
    Route::resource('news', NewsController::class);
    Route::resource('properties', PropertyController::class);
    Route::resource('events', EventController::class);
    Route::resource('buy-sell', BuySellController::class);
    Route::resource('offers', OfferController::class);
    Route::resource('jobs', JobController::class);
});

