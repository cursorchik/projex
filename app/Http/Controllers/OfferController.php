<?php

namespace App\Http\Controllers;

use App\Helpers\NotificationHelper;
use App\Models\Lot;
use App\Models\Offer;
use App\Notifications\GeneralNotification;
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

		$lot->load('author');

		$offer = Offer::create([
			'user_id' => Auth::id(),
			'lots_id' => $lot->id,
			'money'   => $validated['money'],
		]);

		if (!$lot->author) {
			\Log::error('Автор не найден');
		}
		else
		{
			$lot->author->notify(new GeneralNotification(
				"Пользователь {$offer->user->name} сделал ставку в размере {$offer->money} на ваш лот «{$lot->name}».",
				'new_bid',
				$lot->id
			));
		}

//		NotificationHelper::notifyLotAuthor(
//			$lot,
//			"Пользователь \"{$offer->user->name}\" сделал ставку в размере {$offer->money} на ваш лот «{$lot->name}».",
//			'new_bid'
//		);

		// Уведомление пользователю, чью ставку перебили (если была предыдущая максимальная)
		$previousMaxOffer = Offer::where('lots_id', $lot->id)
								 ->where('user_id', '!=', Auth::id())
								 ->where('money', '<', $offer->money)
								 ->orderBy('money', 'desc')
								 ->first();

		if ($previousMaxOffer)
		{
			NotificationHelper::notifyUser(
				$previousMaxOffer->user,
				"Вашу ставку в размере {$previousMaxOffer->money} перебил \"{$offer->user->name}\" на лоте «{$lot->name}».",
				'outbid',
				$lot
			);
		}

		return back()->with('success', "Ставка в размере {$offer->money} успешно сделана!");
	}
}
