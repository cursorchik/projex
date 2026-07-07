<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Lot extends Model
{
	use HasFactory;

	protected $fillable = ['name', 'description', 'likes', 'views', 'user_id', 'ends_at'];

	protected $appends = ['status'];

	public function getStatusAttribute(): string
	{
		if ($this->ends_at === null) return 'not_started';
		return $this->ends_at && now()->greaterThan($this->ends_at) ? 'closed' : 'active';
	}

	public function getCurrentPriceAttribute()
	{
		return $this->offers()->max('money') ?? 0;
	}

	public function isActive(): bool
	{
		return $this->status === 'active';
	}

	public function isNotStarted(): bool
	{
		return $this->status === 'not_started';
	}

	public function setDefaultEndsAt(): void
	{
		$this->ends_at = now()->addDays(7);
	}

	public function close(): void
	{
		$this->ends_at = now();
		$this->save();
	}

	public function reopen(Carbon $newEndsAt): void
	{
		$this->ends_at = $newEndsAt;
		$this->save();
	}

	public function author(): BelongsTo
	{
		return $this->belongsTo(User::class, 'user_id');
	}

	public function offers(): HasMany
	{
		return $this->hasMany(Offer::class, 'lots_id');
	}

	public function views(): HasMany
	{
		return $this->hasMany(LotView::class);
	}

	public function highestOffer(): Lot|HasOne
	{
		return $this->hasOne(Offer::class, 'lots_id')
					->latest('money')
					->orderByDesc('money')
					->limit(1);
	}

}
