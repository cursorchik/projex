<?php

namespace App\Http\Middleware;

use App\Models\ChatRoom;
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
		$unreadChatsCount = $user ? ChatRoom::getUnreadChatsCountForUser($user) : 0;

		return [
			...parent::share($request),
			'auth' => [
				'user' => $user ? [
					...$user->toArray(),
					'notifications' => $user->notifications()->latest()->take(10)->get(),
				] : null,
			],
			'unreadChatsCount' => function () use ($request) {
				if ($request->user()) {
					return ChatRoom::getUnreadChatsCountForUser($request->user());
				}
				return 0;
			},
		];
	}
}
