import {PageProps} from '@/types';
import {Head, Link, usePage} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import Filters from '@/Components/Filters';
import {Heart, Eye, Plus, Clock, Pencil} from 'lucide-react';

export interface Lot
{
	id: number;
	name: string;
	description: string;
	author: {
		id: number;
		name: string;
	};
	created_at: string;
	updated_at: string;
	likes: number;
	views: number;
	ends_at: string | null;
	status: 'not_started' | 'active' | 'closed';
}

export default function Index({items, isMyLots, filters, authors}: PageProps<{
	items: Lot[];
	isMyLots?: boolean;
	filters?: any;
	authors?: { id: number; name: string }[];
}>)
{
	const {props} = usePage();
	const user = props.auth.user;

	const statusMap: Record<Lot['status'], { label: string; color: string }> = {
		not_started: {label: 'Не начаты', color: 'bg-gray-100 text-gray-600'},
		active: {label: 'Активен', color: 'bg-green-100 text-green-700'},
		closed: {label: 'Завершён', color: 'bg-red-100 text-red-700'},
	};

	return (
		<HomeLayout>
			<Head title={isMyLots ? 'Мои лоты' : 'Все лоты'}/>

			<div className="flex flex-col gap-4">
				{isMyLots && (
					<div className="flex justify-end">
						<Link
							href={route('lots.create')}
							className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition shadow-sm"
						>
							<Plus className="w-5 h-5"/>
							Создать лот
						</Link>
					</div>
				)}

				<Filters
					filters={filters || {}}
					routeName={isMyLots ? 'lots.my' : 'lots.index'}
					showAuthorFilter={!isMyLots && user?.is_admin}
					authors={authors || []}
				/>

				{items?.length ? (
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{items.map((lot) =>
						{
							const canEdit = isMyLots;
							const statusInfo = statusMap[lot.status] || statusMap.not_started;

							return (
								<Link
									key={lot.id}
									href={route('lots.show', lot.id)}
									className="block bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition cursor-pointer relative"
								>
									<div className="p-4">
										<h3 className="text-lg font-semibold text-gray-800 truncate">{lot.name}</h3>
										<p className="text-sm text-gray-500 mt-1">
											Автор: {lot.author.name}
										</p>

										{lot.description && (
											<p className="text-sm text-gray-500 mt-1 line-clamp-2">
												{lot.description}
											</p>
										)}

										<div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                                            <span className="flex items-center gap-1">
                                                <Heart className="w-4 h-4 text-red-500 fill-red-500"/>
												{lot.likes}
                                            </span>
											<span className="flex items-center gap-1">
                                                <Eye className="w-4 h-4 text-blue-500"/>
												{lot.views}
                                            </span>
										</div>

										<div className="mt-2 flex flex-wrap items-center gap-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${statusInfo.color}`}>
                                                {statusInfo.label}
                                            </span>
											{lot.ends_at && (
												<span className="flex items-center gap-1 text-xs text-gray-400">
                                                    <Clock className="w-3 h-3"/>
                                                    до {new Date(lot.ends_at).toLocaleDateString()}
                                                </span>
											)}
										</div>

										<div className="mt-2 text-xs text-gray-400">
											Создан: {new Date(lot.created_at).toLocaleDateString()}
										</div>

										{canEdit && (
											<Link
												href={route('lots.edit', lot.id)}
												className="absolute top-2 right-2 p-1.5 bg-gray-100 rounded-full hover:bg-gray-200 transition"
												onClick={(e) => e.stopPropagation()}
											>
												<Pencil className="w-4 h-4 text-gray-600"/>
											</Link>
										)}
									</div>
								</Link>
							);
						})}
					</div>
				) : (
					<div className="text-center py-12 bg-gray-50 rounded-xl">
						<p className="text-gray-500 text-lg">Лоты не найдены</p>
						{!isMyLots && (
							<Link
								href={route('lots.create')}
								className="inline-block mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
							>
								Создать первый лот
							</Link>
						)}
					</div>
				)}
			</div>
		</HomeLayout>
	);
}
