<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Offer extends Model
{
	use HasFactory;

	protected $fillable = ['user_id', 'lots_id', 'money'];

	public function lot(): BelongsTo
	{
		return $this->belongsTo(Lot::class, 'lots_id');
	}

	public function user(): BelongsTo
	{
		return $this->belongsTo(User::class);
	}
}
