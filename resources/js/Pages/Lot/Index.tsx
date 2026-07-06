import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import { Heart, Eye, Plus } from 'lucide-react';

export interface Lot {
	id: number;
	name: string;
	author: {
		id: number;
		name: string;
	};
	created_at: string;
	updated_at: string;
	likes: number;
	views: number;
}

export default function Index({ items, isMyLots }: PageProps<{ items: Lot[]; isMyLots?: boolean }>) {
	return (
		<HomeLayout>
			<Head title={isMyLots ? 'Мои лоты' : 'Все лоты'} />

			<div className="flex flex-col gap-4">
				{isMyLots && (
					<div className="flex justify-end">
						<Link
							href={route('lots.create')}
							className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition shadow-sm"
						>
							<Plus className="w-5 h-5" />
							Создать лот
						</Link>
					</div>
				)}

				{items?.length ? (
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{items.map((lot) => (
							<div
								key={lot.id}
								className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition"
							>
								<div className="p-4">
									<h3 className="text-lg font-semibold text-gray-800">{lot.name}</h3>
									<p className="text-sm text-gray-500 mt-1">
										Автор: {lot.author.name}
									</p>
									<div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
											{lot.likes}
                                        </span>
										<span className="flex items-center gap-1">
                                            <Eye className="w-4 h-4 text-blue-500" />
											{lot.views}
                                        </span>
									</div>
									<div className="mt-2 text-xs text-gray-400">
										Создан: {new Date(lot.created_at).toLocaleDateString()}
									</div>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="text-center py-12 bg-gray-50 rounded-xl">
						<p className="text-gray-500 text-lg">Лоты отсутствуют</p>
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
