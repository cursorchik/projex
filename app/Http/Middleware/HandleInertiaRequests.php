<?php

namespace App\Http\Middleware;

use Inertia\Middleware;
use Illuminate\Http\Request;

class HandleInertiaRequests extends Middleware
{
	protected $rootView = 'app';

	public function version(Request $request): ?string
	{
		return parent::version($request);
	}

	public function share(Request $request): array
	{
		$user = $request->user();

		return [
			...parent::share($request),
			'auth' => [
				'user' => $user ? [
					...$user->toArray(),
					'notifications' => $user->notifications()->latest()->take(10)->get(),
				] : null,
			],
		];
	}
}
