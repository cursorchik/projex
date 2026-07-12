<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChatRoom extends Model
{
	protected $fillable = ['lot_id'];

	protected $hidden = ['pivot', 'created_at', 'updated_at'];

	public function messages(): HasMany
	{
		return $this->hasMany(Message::class);
	}

	public function lot(): BelongsTo
	{
		return $this->belongsTo(Lot::class);
	}

	public function users(): BelongsToMany
	{
		return $this->belongsToMany(User::class, 'chat_room_user')
					->withPivot('last_read_at')
					->withTimestamps();
	}

	public function getUnreadCountForUser(User $user): int
	{
		$pivot = $this->users()->where('user_id', $user->id)->first()?->pivot;
		$lastRead = $pivot?->last_read_at ?? $user->created_at;
		return $this->messages()
					->where('created_at', '>', $lastRead)
					->where('user_id', '!=', $user->id) // <-- исключаем сообщения самого пользователя
					->count();
	}

	public function getFirstUnreadMessageForUser(User $user): ?Message
	{
		$pivot = $this->users()->where('user_id', $user->id)->first()?->pivot;
		$lastRead = $pivot?->last_read_at ?? $user->created_at;

		return $this->messages()
					->where('created_at', '>', $lastRead)
					->where('user_id', '!=', $user->id) // <-- исключаем свои сообщения
					->orderBy('created_at', 'asc')
					->first();
	}

	public static function getUnreadChatsCountForUser(User $user): int
	{
		$count = 0;
		foreach ($user->chatRooms as $chat)
		{
			$unread = $chat->getUnreadCountForUser($user);
			if ($unread > 0) $count++;
		}
		\Log::info('Unread chats for user ' . $user->id . ': ' . $count);
		return $count;
	}
}
