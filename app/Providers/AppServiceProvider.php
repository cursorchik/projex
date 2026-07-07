<?php

namespace App\Providers;

use App\Models\Lot;
use App\Policies\LotPolicy;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
	protected array $policies = [
		Lot::class => LotPolicy::class,
	];

    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
    }
}
