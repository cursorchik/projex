<?php

namespace App\Http\Controllers;

use App\Models\Lot;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class OfferController extends Controller
{
	public function store(Request $request, Lot $lot)
	{
		if ($lot->user_id === Auth::id()) return back()->with('error', 'Вы не можете делать ставку на свой лот.');

		if (!$lot->isActive()) return back()->withErrors(['money' => 'Вы не можете сделать ставку, так как торги по этому лоту уже завершены :[']);

		$validated = $request->validate([
			'money' => 'required|integer|min:1',
		]);

		$lastOffer = Offer::where('user_id', Auth::id())
						  ->where('lots_id', $lot->id)
						  ->latest()
						  ->first();

		if ($lastOffer)
		{
			$secondsSinceLast = $lastOffer->created_at->diffInSeconds(now());
			if ($secondsSinceLast < 60)
			{
				$secondsLeft = round(60 - $secondsSinceLast);
				return back()->withErrors([
					'money' => "Следующая ставка будет доступна через {$secondsLeft} секунд."
				]);
			}
		}

		$currentMax = $lot->offers()->max('money') ?? 0;

		if ($validated['money'] <= $currentMax) {
			throw ValidationException::withMessages([
				'money' => "Ставка должна быть больше текущей максимальной ставки ({$currentMax}).",
			]);
		}

		$offer = Offer::create([
			'user_id' => Auth::id(),
			'lots_id' => $lot->id,
			'money'   => $validated['money'],
		]);

		return back()->with('success', "Ставка в размере {$offer->money} успешно сделана!");
	}
}
