import {Head, useForm} from '@inertiajs/react';
import { FormEvent } from 'react';
import HomeLayout from '@/Layouts/HomeLayout'

export default function Create() {
	const { data, setData, post, processing, errors } = useForm({
		name: '',
		description: '',
		ends_at: '', // будет строка для input datetime-local
	});

	const submit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		post(route('lots.store'));
	};

	return (
		<HomeLayout>
			<Head title="Создание лота" />
			<div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md">
				<h2 className="text-2xl font-bold mb-6">Создать новый лот</h2>
				<form onSubmit={submit} className="flex flex-col gap-4">
					<div>
						<label className="block text-sm font-medium text-gray-700">Название</label>
						<input
							type="text"
							value={data.name}
							onChange={e => setData('name', e.target.value)}
							className="w-full border rounded px-3 py-2"
							required
						/>
						{errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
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
						<label className="block text-sm font-medium text-gray-700">Дата окончания торгов (необязательно)</label>
						<input
							type="datetime-local"
							value={data.ends_at}
							onChange={e => setData('ends_at', e.target.value)}
							className="w-full border rounded px-3 py-2"
						/>
						{errors.ends_at && <p className="text-red-500 text-sm">{errors.ends_at}</p>}
					</div>
					<button type="submit" disabled={processing} className="bg-blue-500 text-white py-2 rounded">
						{processing ? 'Создание...' : 'Создать лот'}
					</button>
				</form>
			</div>
		</HomeLayout>
	);
}
