<?php

namespace Database\Factories;

use App\Models\Lot;
use App\Models\User;
use App\Models\LotView;
use Illuminate\Database\Eloquent\Factories\Factory;

class LotViewFactory extends Factory
{
	protected $model = LotView::class;

	public function definition(): array
	{
		return [
			'lot_id' => Lot::factory(),
			'user_id' => User::factory(),
			'viewed_at' => $this->faker->dateTimeBetween('-1 month', 'now'),
		];
	}

	// Метод для привязки к конкретному лоту
	public function forLot(Lot $lot): self
	{
		return $this->state([
			'lot_id' => $lot->id,
		]);
	}

	// Метод для привязки к конкретному пользователю
	public function forUser(User $user): self
	{
		return $this->state([
			'user_id' => $user->id,
		]);
	}
}
