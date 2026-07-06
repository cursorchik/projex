import { Head } from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function Create() {
	const { data, setData, post, processing, errors } = useForm({
		name: '',
	});

	const submit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		post(route('lots.store'));
	};

	return (
		<HomeLayout>
			<Head title="Создание лота" />

			<div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md">
				<h2 className="text-2xl font-bold mb-6 text-gray-800">Создать новый лот</h2>

				<form onSubmit={submit} className="flex flex-col gap-4">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Название лота
						</label>
						<input
							type="text"
							name="name"
							value={data.name}
							onChange={(e) => setData('name', e.target.value)}
							className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
							placeholder="Введите название"
							autoFocus
						/>
						{errors.name && (
							<p className="mt-1 text-sm text-red-500">{errors.name}</p>
						)}
					</div>

					<button
						type="submit"
						disabled={processing}
						className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{processing ? 'Создание...' : 'Создать лот'}
					</button>
				</form>
			</div>
		</HomeLayout>
	);
}
