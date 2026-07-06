<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Lot extends Model
{
	protected $fillable = ['name', 'likes', 'views', 'user_id'];

	public function author(): BelongsTo
	{
		return $this->belongsTo(User::class, 'user_id');
	}

}
