<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewMessage implements ShouldBroadcast
{
	use Dispatchable, InteractsWithSockets, SerializesModels;

	public Message $message;

	public function __construct(Message $message)
	{
		$this->message = $message;
	}

	public function broadcastOn(): PrivateChannel
	{
		return new PrivateChannel('chat.' . $this->message->chat_room_id);
	}

	public function broadcastWith(): array
	{
		return [
			'message' => $this->message->load('user'),
		];
	}
}
