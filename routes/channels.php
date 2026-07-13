<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('test-channel', function () {
	return true;
});

Broadcast::channel('chat.{chatId}', function ($user, $chatId) {
	return $user->chatRooms()->where('chat_room_id', $chatId)->exists();
});

Broadcast::channel('user.{userId}', function ($user, $userId) {
	return (int) $user->id === (int) $userId;
});
