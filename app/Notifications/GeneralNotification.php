<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;

class GeneralNotification extends Notification
{
//	implements ShouldQueue
//	use Queueable;

	public function __construct(
		public string $message,
		public string $type,
		public ?int   $lotID = null,
	) {}

	public function via(object $notifiable): array
	{
		return ['database'];
	}

	public function toDatabase(object $notifiable): array
	{
		\Log::info('Сохранение уведомления', [
			'notifiable_id' => $notifiable->id,
			'message' => $this->message,
		]);

		return [
			'message' => $this->message,
			'type' => $this->type,
			'lot_id' => $this->lotID,
		];
	}
}
