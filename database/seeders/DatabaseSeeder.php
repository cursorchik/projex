<?php

namespace Database\Seeders;

use App\Models\Lot;
use App\Models\LotView;
use App\Models\Offer;
use App\Models\User;
use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
	public function run(): void
	{
		// 1. Админ
		User::factory()->create([
			'name' => 'Admin',
			'email' => 'admin@example.com',
			'password' => Hash::make('password'),
			'is_admin' => true,
		]);

		// 2. 20 пользователей
		$users = User::factory(20)->create();

		// 3. 50 лотов
		$lots = Lot::factory(50)->create();

		// 4. Ставки (только для активных или завершённых лотов)
		foreach ($lots as $lot) {
			// Не создаём ставки для лотов с not_started
			if ($lot->isNotStarted()) {
				continue;
			}

			// Определяем допустимый диапазон дат для ставок
			$start = $lot->created_at;
			$end = $lot->isActive() ? Carbon::now() : Carbon::parse($lot->ends_at);

			// Если конец раньше начала – пропускаем (некорректные данные)
			if ($end->lt($start)) {
				continue;
			}

			$offerCount = rand(0, 10);
			$potentialUsers = $users->where('id', '!=', $lot->user_id);
			$offerCount = min($offerCount, $potentialUsers->count());

			if ($offerCount === 0) continue;

			$selectedUsers = $potentialUsers->random($offerCount);

			foreach ($selectedUsers as $user) {
				$createdAt = $this->randomDateBetween($start, $end);

				$currentMax = Offer::where('lots_id', $lot->id)->max('money') ?? 0;
				$newMoney = rand($currentMax + 1, $currentMax + 10000);

				Offer::factory()->create([
					'user_id' => $user->id,
					'lots_id' => $lot->id,
					'money' => $newMoney,
					'created_at' => $createdAt,
					'updated_at' => $createdAt,
				]);
			}
		}

		// 5. Просмотры (только для активных и завершённых лотов)
		foreach ($lots as $lot) {
			if ($lot->isNotStarted()) {
				continue;
			}

			$viewCount = rand(0, 20);
			$potentialUsers = $users->where('id', '!=', $lot->user_id);
			$selectedUsers = $potentialUsers->random(min($viewCount, $potentialUsers->count()));

			foreach ($selectedUsers as $user) {
				$exists = LotView::where('lot_id', $lot->id)
								 ->where('user_id', $user->id)
								 ->exists();
				if (!$exists) {
					LotView::create([
						'lot_id' => $lot->id,
						'user_id' => $user->id,
						'viewed_at' => $this->randomDateBetween($lot->created_at, now()),
					]);
				}
			}
		}

		// 6. Обновляем счётчик views
		foreach ($lots as $lot) {
			$count = LotView::where('lot_id', $lot->id)->count();
			if ($count > 0) {
				$lot->views = $count;
				$lot->save();
			}
		}
	}

	private function randomDateBetween($start, $end): string
	{
		return Carbon::instance(
			Factory::create()->dateTimeBetween($start, $end)
		)->toDateTimeString();
	}
}
