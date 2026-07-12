<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;

class GeneralNotification extends Notification
{
	public function __construct(
		public string $message,
		public string $type,
		public ?int   $lotID = null,
		public ?int   $messageID = null,
		public ?int   $chatRoomID = null,
		public ?int   $count = null,
	) {}

	public function via(object $notifiable): array
	{
		return ['database'];
	}

	public function toDatabase(object $notifiable): array
	{
		return [
			'message' => $this->message,
			'type' => $this->type,
			'lot_id' => $this->lotID,
			'message_id' => $this->messageID,
			'chat_room_id' => $this->chatRoomID,
			'count' => $this->count,
		];
	}
}
