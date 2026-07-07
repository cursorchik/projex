import {PageProps} from '@/types';
import {Head, useForm} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import {FormEvent} from 'react';

interface Lot
{
	id: number;
	name: string;
	description: string;
	ends_at: string | null;
}

export default function Edit({lot}: PageProps<{ lot: Lot }>)
{
	const {data, setData, put, processing, errors} = useForm({
		name: lot.name,
		description: lot.description,
		ends_at: lot.ends_at ? lot.ends_at.slice(0, 16) : '', // для input datetime-local
	});

	const submit = (e: FormEvent<HTMLFormElement>) =>
	{
		e.preventDefault();
		put(route('lots.update', lot.id));
	};

	return (
		<HomeLayout>
			<Head title={`Редактирование: ${lot.name}`}/>

			<div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md">
				<h2 className="text-2xl font-bold mb-6">Редактировать лот</h2>

				<form onSubmit={submit} className="flex flex-col gap-4">
					<div>
						<label className="block text-sm font-medium text-gray-700">Название</label>
						<input
							type="text"
							value={data.name}
							onChange={e => setData('name', e.target.value)}
							className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
							required
						/>
						{errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700">Описание</label>
						<textarea
							value={data.description}
							onChange={e => setData('description', e.target.value)}
							className="w-full border rounded px-3 py-2 h-24"
							placeholder="Описание лота"
						/>
						{errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700">Дата окончания торгов</label>
						<input
							type="datetime-local"
							value={data.ends_at}
							onChange={e => setData('ends_at', e.target.value)}
							className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
						/>
						{errors.ends_at && <p className="text-red-500 text-sm mt-1">{errors.ends_at}</p>}
					</div>

					<button
						type="submit"
						disabled={processing}
						className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
					>
						{processing ? 'Сохранение...' : 'Сохранить'}
					</button>
				</form>
			</div>
		</HomeLayout>
	);
}
