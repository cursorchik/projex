<?php

namespace App\Http\Middleware;

use Closure;
use http\Env;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
	public function handle(Request $request, Closure $next): Response
	{
		if ($request->is('admin/login') || $request->is('admin/logout')) {
			return $next($request);
		}

		if (!auth()->user()->is_admin) {
			\Auth::logout();
			abort(403);
		}

		return $next($request);
	}
}
