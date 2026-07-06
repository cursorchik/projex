import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout'

import { Heart, Eye } from 'lucide-react';

export interface Lot {
	id			: number;
	name		: string;
	created_at	: string;
	updated_at	: string;
	likes		: number;
	views		: number;
}

export default function Index({ items }: PageProps<{ items: Lot[] }>)
{
    return (
        <HomeLayout>
            <Head title="Главная" />
			<div className="flex gap-2 flex-col">
				{items?.length ? items.map(value =>
					<div key={value.id} className="p-2 bg-gray-200">
						<p>{value.name}</p>
						<p className="flex items-center gap-1">
							<Heart className="w-5 h-5 text-red-500"/>
							{value.likes}
						</p>
						<p className="flex items-center gap-1">
							<Eye className="w-5 h-5 text-blue-500"/>
							{value.views}
						</p>
					</div>
				) : <div>
					<p>Лоты отсутствуют!!!!</p>
					<p>
						<Link href={route('lots.create')}>Создание</Link>
					</p>
				</div>}
			</div>
        </HomeLayout>
    );
}
