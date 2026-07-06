import ApplicationLogo from '@/Components/ApplicationLogo';
import {Link, usePage} from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import {HomeIcon, ListIcon, PlusIcon} from 'lucide-react'
import Sidebar from '@/Components/Sidebar';

export default function HomeLayout({ children }: PropsWithChildren)
{
	const { url } = usePage();

	const menuItems = [
		{ label: 'Главная', href: '/', icon: <HomeIcon className="w-5 h-5" /> },
		{ label: 'Мои лоты', href: '/my-lots', icon: <ListIcon className="w-5 h-5" /> },
		// { label: 'Создать лот', href: '/lots/create', icon: <PlusIcon className="w-5 h-5" /> },
	];

	return (
		<div className="flex flex-col min-h-screen">
			<div className="p-2 border-b border-gray-400 flex-none">
				<Link href="/" className="block w-10 h-10 bg-black"/>
			</div>

			<div className="grid grid-cols-[200px_auto] flex-1">
				<Sidebar items={menuItems} currentRoute={url} />
				<div className="p-2">
					{children}
				</div>
			</div>

			<div className="flex-none border-t border-gray-400 p-2">
				это футтер
			</div>
		</div>
	);
}
