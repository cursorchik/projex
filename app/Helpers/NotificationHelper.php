<?php

namespace App\Helpers;

use App\Models\Lot;
use App\Models\User;
use App\Notifications\GeneralNotification;
use Illuminate\Support\Facades\Notification;

class NotificationHelper
{
	public static function notifyUser(User $user, string $message, string $type, ?Lot $lot = null): void
	{
		$user->notify(new GeneralNotification(
			message: $message,
			type: $type,
			lotID: $lot?->id
		));
	}

	public static function notifyLotAuthor(Lot $lot, string $message, string $type): void
	{
		if (!$lot->author) {
			\Log::error('Автор лота не загружен!', ['lot_id' => $lot->id]);
			return;
		}
		\Log::info('Отправка уведомления автору', ['user_id' => $lot->author->id, 'message' => $message]);
		self::notifyUser($lot->author, $message, $type, $lot);
	}
}
