import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

interface MenuItem {
	label: string;
	href: string;
	icon?: ReactNode;
	badge?: number;
}

interface SidebarProps {
	items: MenuItem[];
	currentRoute?: string;
}

export default function Sidebar({ items, currentRoute }: SidebarProps) {
	return (
		<aside className="h-full border-r border-gray-200 bg-gray-50 p-4">
			<nav className="flex flex-col gap-2">
				{items.map((item) => {
					const isActive = currentRoute === item.href;
					return (
						<Link
							key={item.href}
							href={item.href}
							className={`
                                flex items-center gap-3 px-3 py-2 rounded-lg transition relative
                                ${isActive
								? 'bg-blue-100 text-blue-700 font-semibold'
								: 'text-gray-700 hover:bg-gray-200'
							}
                            `}
						>
							{item.icon && <span className="w-5 h-5">{item.icon}</span>}
							<span>{item.label}</span>
							{item.badge !== undefined && item.badge > 0 && (
								<span className="ml-auto bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                                    {item.badge}
                                </span>
							)}
						</Link>
					);
				})}
			</nav>
		</aside>
	);
}
