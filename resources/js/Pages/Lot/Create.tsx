import {PageProps} from '@/types';
import {Head, Link} from '@inertiajs/react';
import HomeLayout from '@/Layouts/HomeLayout';
import {useForm} from '@inertiajs/react';
import React, {FormEvent} from 'react'

export interface Lot
{
	id: number;
	name: string;
	created_at: string;
	updated_at: string;
	likes: number;
	views: number;
}

export default function Create({items}: PageProps<{ items: Lot[] }>)
{
	const { data, setData, post } = useForm({
		name: ''
	});

	const submit = (e: FormEvent<HTMLFormElement>) =>
	{
		e.preventDefault();
		post(route('lots.store'))
	}

	return (
		<HomeLayout>
			<Head title="Создание"/>
			<form onSubmit={submit}>
				<label>
					Название<br/>
					<input
						type="text"
						name="name"
						value={data.name}
						onChange={e => setData('name', e.target.value)}
					/>
				</label>
				<button type="submit">Создать</button>
			</form>
		</HomeLayout>
	);
}
