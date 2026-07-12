<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class NotificationController extends Controller
{
	public function markAsRead(string $id)
	{
		try
		{
			$notification = Auth::user()->notifications()->findOrFail($id);
			$notification->markAsRead();
			return redirect()->back()->with('success', 'Уведомление прочитано');
		}
		catch (\Exception $e)
		{
			Log::error("Ошибка прочтения уведомления #{$id}\n\n" . $e->getMessage());
			return redirect()->back()->with('error', 'Не удалось отметить уведомление как прочитанное');
		}
	}

	public function markAllAsRead()
	{
		try
		{
			Auth::user()->unreadNotifications->markAsRead();
			return redirect()->back()->with('success', 'Все уведомления прочитаны');
		}
		catch (\Exception $e)
		{
			Log::error('Ошибка прочтения всех уведомлений' . "\n" . $e->getMessage());
			return redirect()->back()->with('error', 'Не удалось отметить все уведомления как прочитанные');
		}
	}
}
