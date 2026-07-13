<?php

namespace App\Http\Controllers;

use App\Events\NewMessage;
use App\Events\NewMessageNotification;
use App\Models\Lot;
use App\Models\Message;
use App\Models\ChatRoom;
use App\Notifications\GeneralNotification;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
	public function index()
	{
		$user = Auth::user();

		$chats = $user->chatRooms()
					  ->with(['lot', 'messages.user', 'users'])
					  ->get()
					  ->map(function ($chat) use ($user) {
						  $chat->unread_count = $chat->getUnreadCountForUser($user);
						  return $chat;
					  });

		return Inertia::render('Chat/Index', [
			'chats' => $chats,
		]);
	}

	public function show(int $chat_id)
	{
		$chat = ChatRoom::findOrFail($chat_id);

		$firstUnread = $chat->getFirstUnreadMessageForUser(Auth::user());
		\Log::info('firstUnread ID: ' . ($firstUnread?->id ?? 'null'));
		$firstUnreadID = $firstUnread?->id;

		if (!$chat->users()->where('user_id', Auth::id())->exists()) {
			abort(403, 'Ошибка открытия чата!!!');
		}

		Auth::user()->unreadNotifications()
			->where('type', GeneralNotification::class)
			->whereJsonContains('data->chat_room_id', $chat->id)
			->update(['read_at' => now()]);

		$chat->load(['messages.user', 'lot', 'users']);

		return Inertia::render('Chat/Show', [
			'chat' => $chat,
			'first_unread_message_id' => $firstUnreadID,
		]);
	}

	public function store(Request $request, Lot $lot)
	{
		$request->validate(['user_id' => 'required|exists:users,id']);

		if (Auth::id() !== $lot->user_id) {
			abort(403, 'Только автор лота может начать чат.');
		}

		$hasOffer = $lot->offers()->where('user_id', $request->user_id)->exists();
		if (!$hasOffer) {
			abort(403, 'Выбранный пользователь не участвовал в торгах.');
		}

		if ($lot->chatRoom) {
			return redirect()->route('chat.show', ['id' => $lot->chatRoom->id]);
		}

		$chat = ChatRoom::create(['lot_id' => $lot->id]);
		$chat->users()->attach([$lot->user_id, $request->user_id]);

		return redirect()->route('chat.show', ['id' => $chat->id]);
	}

	public function sendMessage(Request $request, ChatRoom $chat)
	{
		$request->validate(['body' => 'required|string|max:1000']);

		if (!$chat->users()->where('user_id', Auth::id())->exists()) {
			abort(403);
		}

		$message = Message::create([
			'chat_room_id' => $chat->id,
			'user_id' => Auth::id(),
			'body' => $request->body,
		]);

		broadcast(new NewMessage($message));

		$otherUsers = $chat->users()->where('user_id', '!=', Auth::id())->get();

		foreach ($otherUsers as $user)
		{
			$existing = $user->notifications()
							 ->where('type', GeneralNotification::class)
							 ->whereNull('read_at')
							 ->whereJsonContains('data->chat_room_id', $chat->id)
							 ->first();

			if ($existing)
			{
				$data = $existing->data;
				$count = $data['count'] ?? 0;
				if (($count + 1) > 999) $count = '999+';
				else $count++;

				$data['message'] = "У вас есть {$count} непрочитанных сообщений в чате «{$chat->lot->name}»";
				$data['count'] = $count;
				$existing->data = $data;
				$existing->updated_at = now();
				$existing->save();
			}
			else
			{
				$user->notify(new GeneralNotification(
					message: "У вас есть 1 непрочитанное сообщение в чате «{$chat->lot->name}»",
					type: 'new_chat_message',
					lotID: $chat->lot_id,
					chatRoomID: $chat->id,
					count: 1,
				));
			}
		}

		$otherUsers = $chat->users()->where('user_id', '!=', Auth::id())->get();

		foreach ($otherUsers as $user)
		{
			// Вычисляем количество непрочитанных для этого пользователя в этом чате
			$unreadCount = $chat->getUnreadCountForUser($user);
			broadcast(new NewMessageNotification($message, $user, $unreadCount));
		}

		return back()->with('success', 'Сообщение отправлено');
	}

	public function markAsRead(Request $request, ChatRoom $chat)
	{
		if (!$chat->users()->where('user_id', Auth::id())->exists()) {
			return response()->json(['error' => 'Forbidden'], 403);
		}

		$request->validate([
			'message_id' => 'required|exists:messages,id',
		]);

		$message = Message::findOrFail($request->message_id);
		if ($message->chat_room_id !== $chat->id) {
			return response()->json(['error' => 'Message does not belong to this chat'], 400);
		}

		$chat->users()->updateExistingPivot(Auth::id(), [
			'last_read_at' => $message->created_at,
		]);

//		Auth::user()->unreadNotifications()
//			->where('type', GeneralNotification::class)
//			->whereJsonContains('data->chat_room_id', $chat->id)
//			->update(['read_at' => now()]);

		return response()->json(['success' => true]);
	}
}
