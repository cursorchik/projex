<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LotView extends Model
{
	public $timestamps = false;

	protected $fillable = ['lot_id', 'user_id', 'viewed_at'];

	protected $casts = [
		'viewed_at' => 'datetime',
	];

	public function lot(): BelongsTo
	{
		return $this->belongsTo(Lot::class);
	}

	public function user(): BelongsTo
	{
		return $this->belongsTo(User::class);
	}
}
