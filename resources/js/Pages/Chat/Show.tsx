import {PageProps} from '@/types';
import {Head, router, useForm, usePage} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import {FormEvent, useEffect, useRef, useState, useCallback} from 'react';
import {Send} from 'lucide-react';
import axios from 'axios';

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
	lot: { id: number; name: string } | null;
	users: User[];
	messages: Message[];
}

export default function Show({chat, first_unread_message_id }: PageProps<{ chat: Chat; first_unread_message_id?: number }>)
{
	const {props} = usePage();
	const user = props.auth.user;
	const {data, setData, post, processing, reset} = useForm({body: ''});

	const [messages, setMessages] = useState(chat.messages || []);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const messageRefs = useRef<Record<number, HTMLDivElement | null>>({});
	const [lastVisibleId, setLastVisibleId] = useState<number | null>(null);
	const hasUnread = !!first_unread_message_id;

	const useDebounce = (fn: (id: number) => void, delay: number) =>
	{
		const timerRef = useRef<NodeJS.Timeout | null>(null);
		return useCallback((id: number) =>
		{
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() =>
			{
				fn(id);
				timerRef.current = null;
			}, delay);
		}, [fn, delay]);
	};

	const sendMarkAsRead = useCallback((messageID: number) =>
	{
		if (!hasUnread) return;
		if (!messageID) return;
		axios.post(route('chat.read', chat.id), {message_id: messageID})
			 .then(() => console.log(`[markAsRead] Успешно помечено до сообщения ${messageID}`))
			 .catch(err => console.error('[markAsRead] Ошибка:', err));
	}, [chat.id, hasUnread]);

	const debouncedMarkAsRead = useDebounce(sendMarkAsRead, 500);

	useEffect(() =>
	{
		const observer = new IntersectionObserver(
			(entries) =>
			{
				entries.forEach(entry =>
				{
					if (entry.isIntersecting)
					{
						const id = Number(entry.target.getAttribute('data-message-id'));
						const message = messages.find(m => m.id === id);
						if (message && message.user_id !== user.id && id > (lastVisibleId || 0))
						{
							console.log(`[Observer] Чужое сообщение ${id} стало видимым`);
							setLastVisibleId(id);
							debouncedMarkAsRead(id);
						}
					}
				});
			},
			{threshold: 0.1}
		);

		document.querySelectorAll('[data-message-id]').forEach(el => observer.observe(el));
		return () => observer.disconnect();
	}, [messages, debouncedMarkAsRead, lastVisibleId, user.id]);

	useEffect(() =>
	{
		if (messages.length === 0) return;
		if (first_unread_message_id)
		{
			const target = messageRefs.current[first_unread_message_id];
			if (target)
			{
				target.scrollIntoView({behavior: 'instant', block: 'center'});
			}
			else
			{
				setTimeout(() =>
				{
					const el = document.querySelector(`[data-message-id="${first_unread_message_id}"]`);
					if (el) el.scrollIntoView({behavior: 'instant', block: 'center'});
					else messagesEndRef.current?.scrollIntoView({behavior: 'instant'});
				}, 100);
			}
		}
		else
		{
			messagesEndRef.current?.scrollIntoView({behavior: 'instant'});
		}
	}, [first_unread_message_id, messages]);

	useEffect(() =>
	{
		if (!chat.id) return;

		const channel = window.Echo.private(`chat.${chat.id}`).listen('NewMessage', (e: any) =>
		{
			console.log('[WebSocket] Новое сообщение:', e.message);
			setMessages(prev => [...prev, e.message]);
			if (e.message.user_id === user.id) messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
		});

		return () =>
		{
			channel.stopListening('NewMessage');
		};
	}, [chat.id, user.id]);

	const submit = (e: FormEvent<HTMLFormElement>) =>
	{
		e.preventDefault();
		post(route('chat.message', chat.id), {
			preserveScroll: true,
			onSuccess: () =>
			{
				const newMessage = {
					id: Date.now() + Math.random(),
					body: data.body,
					user_id: user.id,
					user: user,
					created_at: new Date().toISOString(),
				};
				setMessages(prev => [...prev, newMessage]);
				reset();
				messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
			},
		});
	};

	if (!chat || !chat.id)
	{
		return (
			<HomeLayout>
				<div className="p-4 text-center text-gray-500">Чат не найден</div>
			</HomeLayout>
		);
	}

	return (
		<HomeLayout>
			<Head title={`Чат: ${chat.lot?.name || 'Без названия'}`}/>
			<div className="max-w-4xl mx-auto">
				<div className="bg-white rounded-xl shadow-md p-4 mb-4">
					<h1 className="text-xl font-bold">{chat.lot?.name || 'Лот не указан'}</h1>
					<p className="text-sm text-gray-500">
						Участники: {chat.users.map(u => u.name).join(', ')}
					</p>
				</div>

				<div className="bg-white rounded-xl shadow-md p-4 h-[500px] flex flex-col">
					<div className="flex-1 overflow-y-auto space-y-2 mb-4">
						{messages.length === 0 ? (
							<p className="text-center text-gray-400">Сообщений пока нет</p>
						) : (
							messages.map(msg => (
								<div
									key={msg.id}
									data-message-id={msg.id}
									ref={(el) => (messageRefs.current[msg.id] = el)}
									className={`flex ${msg.user_id === user.id ? 'justify-end' : 'justify-start'}`}
								>
									<div
										className={`break-words max-w-xs px-4 py-2 rounded-lg ${
											msg.user_id === user.id
												? 'bg-blue-500 text-white'
												: 'bg-gray-100 text-gray-800'
										}`}
									>
										<div className="text-xs opacity-75">{msg.user?.name || 'Пользователь'}</div>
										<div>{msg.body}</div>
										<div className="text-xs opacity-50 text-right mt-1">
											{new Date(msg.created_at).toLocaleString()}
										</div>
									</div>
								</div>
							))
						)}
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
