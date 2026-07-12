import {PageProps} from '@/types';
import {Head, Link} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';

interface Chat
{
	id: number;
	lot: {
		id: number;
		name: string;
	};
	messages: {
		id: number;
		body: string;
		user_id: number;
		user: { name: string };
		created_at: string;
	}[];
	users: { id: number; name: string }[];
	created_at: string;
	unread_count: number;
}

export default function Index({chats}: PageProps<{ chats: Chat[] }>)
{
	const totalUnread = chats.reduce((sum, chat) => sum + chat.unread_count, 0);

	return (
		<HomeLayout>
			<Head title="Чаты"/>
			<div className="max-w-4xl mx-auto">
				<div className="flex justify-between items-center mb-4">
					<h1 className="text-2xl font-bold">Мои чаты</h1>
					{totalUnread > 0 && (
						<span className="bg-blue-500 text-white text-sm px-3 py-1 rounded-full">
                            {totalUnread} новых сообщений
                        </span>
					)}
				</div>

				{chats.length === 0 ? (
					<p className="text-gray-500">У вас пока нет чатов</p>
				) : (
					<div className="space-y-3">
						{chats.map((chat) => (
							<Link
								key={chat.id}
								href={route('chat.show', chat.id)}
								className="block bg-white rounded-xl shadow p-4 hover:shadow-lg transition relative"
							>
								<div className="flex justify-between items-center">
									<div className="flex items-center gap-3">
										<div>
											<div className="font-semibold flex items-center gap-2">
												{chat.lot.name}
												{chat.unread_count > 0 && (
													<span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                                                        {chat.unread_count} новых
                                                    </span>
												)}
											</div>
											<div className="text-sm text-gray-500">
												Участники: {chat.users.map(u => u.name).join(', ')}
											</div>
										</div>
									</div>
									<div className="text-sm text-gray-400">
										{chat.messages.length > 0 && (
											<div>
												Последнее: {new Date(chat.messages[chat.messages.length - 1].created_at).toLocaleDateString()}
											</div>
										)}
									</div>
								</div>
							</Link>
						))}
					</div>
				)}
			</div>
		</HomeLayout>
	);
}
