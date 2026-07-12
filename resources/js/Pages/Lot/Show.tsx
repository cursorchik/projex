import {PageProps} from '@/types';
import {Head, Link, router, usePage} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import {Heart, Eye, Gavel, User, Clock, Calendar} from 'lucide-react';
import {useForm} from '@inertiajs/react';
import {FormEvent, useState} from 'react';

interface Offer
{
	id: number;
	user: {
		id: number;
		name: string;
	};
	money: number;
	created_at: string;
}

interface Lot {
	id: number;
	name: string;
	description: string;
	author: {
		id: number;
		name: string;
	};
	likes: number;
	views: number;
	created_at: string;
	ends_at: string | null;
	status: 'not_started' | 'active' | 'closed';
	offers: Offer[];
	chat_room?: { id: number; } | null;
	winner?: { id: number; name: string; } | null;
	bidders?: { id: number; name: string; }[];
}

export default function Show({lot}: PageProps<{ lot: Lot }>)
{
	const {props} = usePage();
	const user = props.auth.user;
	const isOwner = lot.author.id === user?.id;
	const isNotStarted = lot.status === 'not_started';
	const isActive = lot.status === 'active';
	const isClosed = lot.status === 'closed';
	const endsAt = lot.ends_at ? new Date(lot.ends_at) : null;

	const {data, setData, post, processing, errors} = useForm({
		money: '',
	});

	const [showBiddersModal, setShowBiddersModal] = useState(false);

	const submit = (e: FormEvent<HTMLFormElement>) =>
	{
		e.preventDefault();
		post(route('offers.store', {lot: lot.id}), {
			preserveScroll: true,
		});
	};

	const currentMax = lot.offers.length > 0
		? Math.max(...lot.offers.map(o => o.money))
		: 0;

	const handleStart = () =>
	{
		const newDate = prompt(
			'Введите дату и время начала (YYYY-MM-DD HH:MM):',
			new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
		);
		if (newDate)
		{
			router.put(route('lots.updateEndsAt', lot.id), {ends_at: newDate});
		}
	};

	const handleClose = () =>
	{
		if (confirm('Закрыть торги по этому лоту?'))
		{
			router.post(route('lots.close', lot.id));
		}
	};

	const handleReopen = () =>
	{
		const newDate = prompt(
			'Введите дату и время возобновления (YYYY-MM-DD HH:MM):',
			new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
		);
		if (newDate)
		{
			router.post(route('lots.reopen', lot.id), {ends_at: newDate});
		}
	};

	const handleUpdateEndsAt = () =>
	{
		const newDate = prompt(
			'Введите новую дату окончания (YYYY-MM-DD HH:MM):',
			endsAt?.toISOString().slice(0, 16) || ''
		);
		if (newDate)
		{
			router.put(route('lots.updateEndsAt', lot.id), {ends_at: newDate});
		}
	};

	const statusMap = {
		not_started: {label: 'Торги не начаты', color: 'bg-gray-100 text-gray-600'},
		active: {label: 'Торги активны', color: 'bg-green-100 text-green-700'},
		closed: {label: 'Торги завершены', color: 'bg-red-100 text-red-700'},
	};
	const statusInfo = statusMap[lot.status];

	return (
		<HomeLayout>
			<Head title={lot.name}/>

			<div className="max-w-4xl mx-auto">
				<div className="bg-white rounded-xl shadow-md p-6 mb-6">
					<h1 className="text-3xl font-bold text-gray-800">{lot.name}</h1>
					<div className="flex flex-wrap items-center gap-4 mt-2 text-gray-600">
                        <span className="flex items-center gap-1">
                            <User className="w-4 h-4"/>
                            Автор: {lot.author.name}
                        </span>
						<span className="flex items-center gap-1">
                            <Heart className="w-4 h-4 text-red-500"/>
							{lot.likes}
                        </span>
						<span className="flex items-center gap-1">
                            <Eye className="w-4 h-4 text-blue-500"/>
							{lot.views}
                        </span>
						<span className="flex items-center gap-1 text-sm">
                            <Calendar className="w-4 h-4"/>
                            Создан: {new Date(lot.created_at).toLocaleDateString()}
                        </span>
					</div>

					<div className="mt-4 flex flex-wrap items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                            {statusInfo.label}
                        </span>
						{endsAt && (
							<span className="flex items-center gap-1 text-sm text-gray-500">
                                <Clock className="w-4 h-4"/>
                                Окончание: {endsAt.toLocaleString()}
                            </span>
						)}
						{!endsAt && lot.status !== 'not_started' && (
							<span className="text-sm text-gray-400">Дата окончания не установлена</span>
						)}
					</div>

					{isOwner && (
						<div className="mt-4 flex flex-wrap gap-3">
							{isNotStarted && (
								<button
									onClick={handleStart}
									className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
								>
									Начать торги (установить дату)
								</button>
							)}
							{isActive && (
								<>
									<button
										onClick={handleClose}
										className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
									>
										Закрыть торги сейчас
									</button>
									<button
										onClick={handleUpdateEndsAt}
										className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
									>
										Изменить дату окончания
									</button>
								</>
							)}
							{isClosed && (
								<button
									onClick={handleReopen}
									className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
								>
									Возобновить торги
								</button>
							)}
						</div>
					)}
				</div>

				{isOwner && lot.status === 'closed' && (
					<div className="mt-4 p-4 bg-gray-50 rounded-lg border">
						<p className="text-sm text-gray-600 mb-2">Торги завершены. Свяжитесь с участником:</p>
						<div className="flex flex-wrap gap-2">
							{lot.winner && (
								<button
									onClick={() => {
										if (lot.chat_room) {
											router.visit(route('chat.show', lot.chat_room.id));
										} else {
											router.post(route('chat.store', lot.id), { user_id: lot.winner?.id });
										}
									}}
									className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
								>
									Связаться с победителем ({lot.winner.name})
								</button>
							)}
							<button
								onClick={() => setShowBiddersModal(true)}
								className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
							>
								Выбрать другого участника
							</button>
						</div>

						{showBiddersModal && (
							<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
								<div className="bg-white rounded-xl p-6 max-w-md w-full">
									<h3 className="text-lg font-bold mb-4">Выберите участника</h3>
									<div className="space-y-2">
										{lot.bidders?.map((bidder) => (
											<button
												key={bidder.id}
												onClick={() => {
													setShowBiddersModal(false);
													if (lot.chat_room)
													{
														router.visit(route('chat.show', lot.chat_room.id));
													} else
													{
														router.post(route('chat.store', lot.id), { user_id: bidder.id });
													}
												}}
												className="block w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition"
											>
												{bidder.name}
											</button>
										))}
										<button
											onClick={() => setShowBiddersModal(false)}
											className="mt-2 w-full px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
										>
											Отмена
										</button>
									</div>
								</div>
							</div>
						)}
					</div>
				)}

				{lot.description && (
					<div className="bg-white rounded-xl shadow-md p-6 mb-6">
						<h3 className="font-semibold text-gray-700">Описание</h3>
						<p className="text-gray-600 whitespace-pre-wrap mt-1">{lot.description}</p>
					</div>
				)}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<div className="md:col-span-2 bg-white rounded-xl shadow-md p-6">
						<h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
							<Gavel className="w-5 h-5"/>
							Текущая цена: {currentMax} ₽
						</h2>

						{
							isNotStarted ? (<p className="text-gray-500">Торги ещё не начались.</p>)
								: isClosed ? (<p className="text-gray-500">Торги по этому лоту завершены.</p>)
									: isOwner ? (<p className="text-gray-500">Вы не можете делать ставку на свой лот.</p>)
										: !user ? (<p className="text-gray-500"><a href={route('login')}
																				   className="text-blue-500 hover:underline">Войдите</a>,
												чтобы сделать ставку.</p>)
											: (
												<form onSubmit={submit} className="flex flex-col gap-2">
													<div className="flex flex-col gap-4">
														<label className="block text-sm font-medium text-gray-700 mb-1">
															Ваша ставка (больше {currentMax})
														</label>
														<div className="flex-1 w-full flex gap-x-3">
															<input
																type="number"
																value={data.money}
																onChange={(e) => setData('money', e.target.value)}
																className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
																min={currentMax + 1}
																required
															/>
															<button
																type="submit"
																disabled={processing}
																className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 whitespace-nowrap self-start"
															>
																{processing ? 'Отправка...' : 'Сделать ставку'}
															</button>
														</div>
													</div>
												</form>
											)}
						{errors.money && (
							<p className="mt-1 text-sm text-red-500">{errors.money}</p>
						)}
					</div>

					<div className="bg-white rounded-xl shadow-md p-6">
						<h3 className="text-lg font-semibold mb-3">История ставок</h3>
						{lot.offers.length === 0 ? (
							<p className="text-gray-400 text-sm">Пока нет ставок</p>
						) : (
							<ul className="space-y-2 max-h-60 overflow-y-auto">
								{lot.offers
									.slice()
									.sort((a, b) => b.money - a.money)
									.map((offer) => (
										<li key={offer.id}
											className="flex justify-between items-center border-b border-gray-100 py-1 text-sm">
											<span>{offer.user.name}</span>
											<span className="font-medium">{offer.money} ₽</span>
											<span className="text-gray-400 text-xs">
                                                {new Date(offer.created_at).toLocaleDateString()}
                                            </span>
										</li>
									))}
							</ul>
						)}
					</div>
				</div>
			</div>
		</HomeLayout>
	);
}
