<?php

namespace Database\Factories;

use App\Models\Lot;
use App\Models\User;
use App\Models\Offer;
use Illuminate\Database\Eloquent\Factories\Factory;

class OfferFactory extends Factory
{
	protected $model = Offer::class;

	public function definition(): array
	{
		return [
			'user_id' => User::factory(),
			'lots_id' => Lot::factory(),
			'money' => $this->faker->numberBetween(100, 10000),
			'created_at' => $this->faker->dateTimeBetween('-1 month', 'now'),
			'updated_at' => now(),
		];
	}

	// Метод для привязки к конкретному лоту
	public function forLot(Lot $lot): self
	{
		return $this->state([
			'lots_id' => $lot->id,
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
