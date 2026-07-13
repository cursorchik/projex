<?php

namespace App\Events;

use App\Models\Message;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewMessageNotification implements ShouldBroadcast
{
	use Dispatchable, InteractsWithSockets, SerializesModels;

	public function __construct(
		public Message $message,
		public User $recipient,
		public int $unreadCount
	) {}

	public function broadcastOn(): PrivateChannel
	{
		return new PrivateChannel('user.' . $this->recipient->id);
	}

	public function broadcastWith(): array
	{
		return [
			'message_id'    => $this->message->id,
			'chat_room_id'  => $this->message->chat_room_id,
			'sender_id'     => $this->message->user_id,
			'sender_name'   => $this->message->user->name,
			'body'          => $this->message->body,
			'chat_name'     => $this->message->chatRoom->lot->name ?? 'Чат',
			'unread_count'  => $this->unreadCount,
			'created_at'    => $this->message->created_at->toISOString(),
		];
	}
}
