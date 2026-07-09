<?php

use App\Http\Controllers\LotController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function ()
{
	Route::get('/', function () {
		return redirect()->route('lots.index');
	});

	Route::resource('lots', LotController::class);
	Route::get('/my-lots', [LotController::class, 'myLots'])->name('lots.my');

	Route::post('/lots/{lot}/offers', [OfferController::class, 'store'])->name('offers.store');
	Route::post('/lots/{lot}/close', [LotController::class, 'close'])->name('lots.close');
	Route::post('/lots/{lot}/reopen', [LotController::class, 'reopen'])->name('lots.reopen');
	Route::put('/lots/{lot}/ends-at', [LotController::class, 'updateEndsAt'])->name('lots.updateEndsAt');

	Route::put('/notifications/{id}/mark-as-read', [NotificationController::class, 'markAsRead'])->name('notifications.mark-as-read');
	Route::put('/notifications/mark-all-as-read', [NotificationController::class, 'markAllAsRead'])->name('notifications.mark-all-as-read');
});

Route::middleware('auth')->group(function ()
{
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
