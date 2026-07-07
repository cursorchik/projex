<?php

namespace Database\Factories;

use App\Models\Lot;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class LotFactory extends Factory
{
	protected $model = Lot::class;

	public function definition(): array
	{
		$status = $this->faker->randomElement(['active', 'closed', 'not_started']);

		$endsAt = null;
		if ($status === 'active')
		{
			$endsAt = $this->faker->dateTimeBetween('now', '+30 days');
		}
		else if ($status === 'closed')
		{
			$endsAt = $this->faker->dateTimeBetween('-30 days', 'now');
		}

		return [
			'name' => $this->faker->unique()->words(3, true), // уникальное название
			'description' => $this->faker->boolean(60) ? $this->faker->paragraph($this->faker->numberBetween(1, 4), true) : '',
			'user_id' => User::factory(), // привязка к пользователю
			'likes' => $this->faker->numberBetween(0, 100),
			'views' => $this->faker->numberBetween(0, 500),
			'ends_at' => $endsAt,
			'created_at' => $this->faker->dateTimeBetween('-1 year', 'now'),
			'updated_at' => now(),
		];
	}
}
