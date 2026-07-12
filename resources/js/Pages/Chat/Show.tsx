import {PageProps} from '@/types';
import {Head, useForm, usePage} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import {FormEvent, useEffect, useRef, useState} from 'react';
import {Send} from 'lucide-react';

interface Message
{
	id: number;
	body: string;
	user_id: number;
	user: { name: string };
	created_at: string;
}

interface User
{
	id: number;
	name: string;
}

interface Chat
{
	id: number;
	lot: {
		id: number;
		name: string;
	} | null;
	users: User[];
	messages: Message[];
}

export default function Show({chat, message_id}: PageProps<{ chat: Chat; message_id?: number }>)
{
	const {props} = usePage();
	const user = props.auth.user;
	const {data, setData, post, processing, reset} = useForm({
		body: '',
	});
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const messageRefs = useRef<Record<number, HTMLDivElement | null>>({});

	const lotName = chat.lot?.name || 'Лот не указан';
	const users = chat.users || [];
	const messages = chat.messages || [];

	// Состояние для подсвеченного сообщения
	const [highlightedMessageId, setHighlightedMessageId] = useState<number | null>(null);

	if (!chat || !chat.id)
	{
		return (
			<HomeLayout>
				<div className="p-4 text-center text-gray-500">
					Чат не найден
				</div>
			</HomeLayout>
		);
	}

	const submit = (e: FormEvent<HTMLFormElement>) =>
	{
		e.preventDefault();
		post(route('chat.message', chat.id), {
			preserveScroll: true,
			onSuccess: () =>
			{
				reset();
				scrollToBottom();
			},
		});
	};

	const scrollToBottom = () =>
	{
		messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
	};

	useEffect(() =>
	{
		if (message_id && messages.length > 0)
		{
			const target = messageRefs.current[message_id];
			if (target)
			{
				target.scrollIntoView({behavior: 'smooth', block: 'center'});

				setHighlightedMessageId(message_id);

				const timer = setTimeout(() =>
				{
					setHighlightedMessageId(null);
				}, 3000);

				return () => clearTimeout(timer);
			}
		}
	}, [message_id, messages]);

	return (
		<HomeLayout>
			<Head title={`Чат: ${lotName}`}/>
			<div className="max-w-4xl mx-auto">
				<div className="bg-white rounded-xl shadow-md p-4 mb-4">
					<h1 className="text-xl font-bold">{lotName}</h1>
					<p className="text-sm text-gray-500">
						Участники: {users.map(u => u.name).join(', ')}
					</p>
				</div>

				<div className="bg-white rounded-xl shadow-md p-4 h-[500px] flex flex-col">
					<div className="flex-1 overflow-y-auto space-y-2 mb-4">
						{
							messages.length === 0
								? <p className="text-center text-gray-400">Сообщений пока нет</p>
								: messages.map((msg) =>
								{
									return (
										<div
											key={msg.id}
											ref={(el) => (messageRefs.current[msg.id] = el)}
											className={`flex ${msg.user_id === user.id ? 'justify-end' : 'justify-start'} transition-all duration-300`}
										>
											<div className={`break-words max-w-xs px-4 py-2 rounded-lg ${msg.user_id === user.id ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'} ${highlightedMessageId === msg.id ? 'ring-4 ring-yellow-400 shadow-lg scale-105' : ''} transition-all duration-300`}>
												<div className="text-xs opacity-75">{msg.user?.name || 'Пользователь'}</div>
												<div>{msg.body}</div>
												<div className="text-xs opacity-50 text-right mt-1">
													{new Date(msg.created_at).toLocaleString()}
												</div>
											</div>
										</div>
									)
								})
						}
						<div ref={messagesEndRef}/>
					</div>

					<form onSubmit={submit} className="flex gap-2">
						<input
							type="text"
							value={data.body}
							onChange={(e) => setData('body', e.target.value)}
							placeholder="Введите сообщение..."
							className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
							required
						/>
						<button
							type="submit"
							disabled={processing}
							className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 flex items-center gap-2"
						>
							<Send className="w-4 h-4"/>
							Отправить
						</button>
					</form>
				</div>
			</div>
		</HomeLayout>
	);
}
