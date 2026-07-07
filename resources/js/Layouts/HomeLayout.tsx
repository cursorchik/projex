import ApplicationLogo from '@/Components/ApplicationLogo';
import {Link, usePage} from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import {HomeIcon, ListIcon, PlusIcon} from 'lucide-react'
import Sidebar from '@/Components/Sidebar';
import Dropdown from '@/Components/Dropdown'

export default function HomeLayout({ children }: PropsWithChildren)
{
	const { url, props } = usePage();

	const menuItems = [
		{ label: 'Главная', href: '/', icon: <HomeIcon className="w-5 h-5" /> },
		{ label: 'Мои лоты', href: '/my-lots', icon: <ListIcon className="w-5 h-5" /> },
		// { label: 'Создать лот', href: '/lots/create', icon: <PlusIcon className="w-5 h-5" /> },
	];

	return (
		<div className="flex flex-col h-screen"> {/* вместо min-h-screen используем h-screen */}
			<div className="p-2 border-b border-gray-400 flex-none flex justify-between items-center">
				<Link href="/" className="block w-10 h-10 bg-black"/>
				<Dropdown>
					<Dropdown.Trigger>
                        <span className="inline-flex rounded-md">
                            <button
								type="button"
								className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none"
							>
                                {props.auth.user.name}
								<svg
									className="-me-0.5 ms-2 h-4 w-4"
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 20 20"
									fill="currentColor"
								>
                                    <path
										fillRule="evenodd"
										d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
										clipRule="evenodd"
									/>
                                </svg>
                            </button>
                        </span>
					</Dropdown.Trigger>

					<Dropdown.Content>
						<Dropdown.Link href={route('profile.edit')}>
							Profile
						</Dropdown.Link>
						<Dropdown.Link href={route('logout')} method="post" as="button">
							Log Out
						</Dropdown.Link>
					</Dropdown.Content>
				</Dropdown>
			</div>

			{/* Основная сетка – занимает всё оставшееся место */}
			<div className="grid grid-cols-[200px_auto] flex-1 overflow-hidden min-h-0">
				<Sidebar items={menuItems} currentRoute={url} />
				{/* Контентная область – прокручивается, если контент выше */}
				<div className="p-2 overflow-y-auto">
					{children}
				</div>
			</div>

			<div className="flex-none border-t border-gray-400 p-2">
				это футтер
			</div>
		</div>
	);
}
