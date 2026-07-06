import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function HomeLayout({ children }: PropsWithChildren)
{
	return (
		<div className="flex flex-col min-h-screen">
			<div className="p-2 border-b border-gray-400 flex-none">
				<Link href="/" className="block w-10 h-10 bg-black"/>
			</div>

			<div className="grid grid-cols-[200px_auto] flex-1">
				<div className="border-r border-gray-400"></div>
				<div className="p-2">
					{children}

				</div>
			</div>

			<div className="flex-none border-t border-gray-400">
				это футтер
			</div>
		</div>
	);
}
