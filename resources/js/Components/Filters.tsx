import { router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { X, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';

interface FiltersProps {
	filters: Record<string, any>;
	routeName: string;
	showAuthorFilter?: boolean;
	authors?: { id: number; name: string }[];
}

export default function Filters({
									filters,
									routeName,
									showAuthorFilter = false,
									authors = [],
								}: FiltersProps) {
	const [localFilters, setLocalFilters] = useState<Record<string, any>>(filters);
	const [isExpanded, setIsExpanded] = useState(false);

	useEffect(() => {
		setLocalFilters(filters);
	}, [filters]);

	const applyFilters = () => {
		router.get(route(routeName), localFilters, {
			preserveState: true,
			preserveScroll: true,
		});
	};

	const resetFilters = () => {
		setLocalFilters({});
		router.get(route(routeName), {}, {
			preserveState: true,
			preserveScroll: true,
		});
	};

	const handleChange = (key: string, value: any) => {
		setLocalFilters((prev) => {
			if (value === '' || value === null || value === undefined) {
				const { [key]: _, ...rest } = prev;
				return rest;
			}
			return { ...prev, [key]: value };
		});
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		applyFilters();
	};

	const hasFilters = Object.keys(localFilters).length > 0;

	const statusOptions = [
		{ value: '', label: 'Все' },
		{ value: 'active', label: 'Активные' },
		{ value: 'closed', label: 'Завершённые' },
		{ value: 'not_started', label: 'Не начаты' },
	];

	const sortOptions = [
		{ value: 'created_at', label: 'По дате' },
		{ value: 'name', label: 'По названию' },
		{ value: 'likes', label: 'По лайкам' },
		{ value: 'views', label: 'По просмотрам' },
		{ value: 'ends_at', label: 'По окончанию' },
	];

	return (
		<div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-4">
			{/* Заголовок-переключатель */}
			<button
				type="button"
				onClick={() => setIsExpanded(!isExpanded)}
				className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition"
			>
                <span className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Фильтры
					{hasFilters && (
						<span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                            {Object.keys(localFilters).length}
                        </span>
					)}
                </span>
				{isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
			</button>

			{/* Панель фильтров */}
			{isExpanded && (
				<form onSubmit={handleSubmit} className="px-3 pb-3 pt-1 border-t border-gray-100">
					<div className="flex flex-wrap items-end gap-2">
						{/* Поиск */}
						<div className="flex-1 min-w-[150px]">
							<div className="relative">
								<Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
								<input
									type="text"
									value={localFilters.search || ''}
									onChange={(e) => handleChange('search', e.target.value)}
									placeholder="Поиск..."
									className="w-full pl-7 pr-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>
						</div>

						{/* Статус */}
						<div className="w-[130px]">
							<select
								value={localFilters.status || ''}
								onChange={(e) => handleChange('status', e.target.value)}
								className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
							>
								{statusOptions.map((opt) => (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								))}
							</select>
						</div>

						{/* Сортировка */}
						<div className="w-[130px]">
							<select
								value={localFilters.sort || 'created_at'}
								onChange={(e) => handleChange('sort', e.target.value)}
								className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
							>
								{sortOptions.map((opt) => (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								))}
							</select>
						</div>

						{/* Порядок */}
						<div className="w-[110px]">
							<select
								value={localFilters.direction || 'desc'}
								onChange={(e) => handleChange('direction', e.target.value)}
								className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
							>
								<option value="desc">По убыванию</option>
								<option value="asc">По возрастанию</option>
							</select>
						</div>

						{/* Автор (админ) */}
						{showAuthorFilter && authors.length > 0 && (
							<div className="w-[130px]">
								<select
									value={localFilters.author_id || ''}
									onChange={(e) => handleChange('author_id', e.target.value ? Number(e.target.value) : '')}
									className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
								>
									<option value="">Все авторы</option>
									{authors.map((author) => (
										<option key={author.id} value={author.id}>
											{author.name}
										</option>
									))}
								</select>
							</div>
						)}

						{/* Кнопки */}
						<div className="flex gap-1">
							<button
								type="submit"
								className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
							>
								Применить
							</button>
							{hasFilters && (
								<button
									type="button"
									onClick={resetFilters}
									className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition flex items-center gap-1"
								>
									<X className="w-3.5 h-3.5" />
									Сброс
								</button>
							)}
						</div>
					</div>
				</form>
			)}
		</div>
	);
}
