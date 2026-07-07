<?php

namespace App\Policies;

use App\Models\Lot;
use App\Models\User;

class LotPolicy
{
	public function owner(User $user, Lot $lot): bool
	{
		return $user->id === $lot->user_id;
	}
}
