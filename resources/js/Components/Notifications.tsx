import React, {useState} from 'react';
import {Link, router, usePage} from '@inertiajs/react';
import {Bell} from 'lucide-react';

interface Notification
{
	id: string;
	type: string;
	data: {
		message: string;
		type: string;
		lot_id?: number;
		chat_room_id?: number;
		message_id?: number;
	};
	read_at: string | null;
	created_at: string;
	updated_at: string;
}

export default function Notifications()
{
	const {props} = usePage();
	const notifications = (props.auth.user?.notifications as Notification[]) || [];
	const unreadCount = notifications.filter((n) => !n.read_at).length;
	const [isOpen, setIsOpen] = useState(false);

	const markAllAsRead = () =>
	{
		router.put(route('notifications.mark-all-as-read'), {}, {
			preserveScroll: true,
			preserveState: true,
		});
	};

	return (
		<div className="relative">
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="relative p-2 hover:bg-gray-100 rounded-full transition"
			>
				<Bell className="w-5 h-5 text-gray-600"/>
				{unreadCount > 0 && (
					<span
						className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {unreadCount}
                    </span>
				)}
			</button>

			{isOpen && (
				<div
					className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
					<div className="p-3 border-b flex justify-between items-center sticky top-0 bg-white">
						<span className="font-medium">Уведомления</span>
						{unreadCount > 0 && (
							<button
								onClick={markAllAsRead}
								className="text-sm text-blue-500 hover:underline"
							>
								Прочитать всё
							</button>
						)}
					</div>

					{notifications.length === 0 ? (
						<div className="p-4 text-center text-gray-400 text-sm">
							У вас нет уведомлений
						</div>
					) : (
						<div className="divide-y">
							{
								notifications.map(notification =>
								{
									if (notification.data.type === 'new_chat_message')
									{
										const url = route('chat.show', {id: notification.data.chat_room_id});

										return <Link
											key={notification.id}
											href={url}
											onClick={() => setIsOpen(false)}
											className={`block p-3 hover:bg-gray-50 transition cursor-pointer ${!notification.read_at ? 'bg-blue-50' : ''}`}
										>
											<div className="text-sm text-gray-800">{notification.data.message}</div>
											<div className="text-xs text-gray-400 mt-1">
												{new Date(notification.updated_at ? notification.updated_at : notification.created_at).toLocaleString()}
											</div>
											{notification.data.chat_room_id && (
												<div className="mt-1 text-sm text-blue-500 hover:underline">
													В чат →
												</div>
											)}
										</Link>
									}
									else
									{
										return <Link
											key={notification.id}
											href={route(`notifications.mark-as-read/${notification.data.chat_room_id}`)}
											className={`block p-3 hover:bg-gray-50 transition cursor-pointer ${!notification.read_at ? 'bg-blue-50' : ''}`}
										>
											<div className="text-sm text-gray-800">{notification.data.message}</div>
											<div className="text-xs text-gray-400 mt-1">
												{new Date(notification.created_at).toLocaleString()}
											</div>
											{!notification.read_at && (
												<div className="mt-1 text-sm text-blue-500 hover:underline">
													Отметить прочитанным →
												</div>
											)}
										</Link>
									}
								})
							}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
