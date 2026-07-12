import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';

export default function ErrorPage({ status, message }: PageProps<{ status: number, message: string }>)
{
	return (
		<HomeLayout>
			<Head title={`Ошибка ${status}`} />
			<div className="flex flex-col items-center justify-center min-h-[60vh]">
				<h1 className="text-4xl font-bold text-gray-800">{`Ошибка ${status}`}</h1>
				<p className="mt-2 text-gray-600">{message}</p>
				<a href="/" className="mt-4 text-blue-500 hover:underline">Вернуться на главную</a>
			</div>
		</HomeLayout>
	);
}
