import {useState, useEffect} from 'react';
import {router, usePage} from '@inertiajs/react';
import {Bell, X} from 'lucide-react';

export default function Notifications()
{
	const {props} = usePage();
	const notifications = props.auth.user?.notifications || [];

	const unreadCount = notifications.filter((n: any) => !n.read_at).length;

	const [isOpen, setIsOpen] = useState(false);

	const markAsRead = (id: string) =>
	{
		router.put(route('notifications.mark-as-read', id));
	};

	const markAllAsRead = () =>
	{
		router.put(route('notifications.mark-all-as-read'));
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
					<div className="p-3 border-b flex justify-between items-center">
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
							{notifications.map((notification) => (
								<div
									key={notification.id}
									className={`p-3 hover:bg-gray-50 transition ${!notification.read_at ? 'bg-blue-50' : ''}`}
									onClick={() =>
									{
										if (notification.read_at) return;
										markAsRead(notification.id)
									}}
								>
									<div className="text-sm text-gray-800">{notification.data.message}</div>
									<div className="text-xs text-gray-400 mt-1">
										{new Date(notification.created_at).toLocaleString()}
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
