<?php

namespace App\Http\Controllers;

use App\Models\Lot;
use App\Models\LotView;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class LotController extends Controller
{
	public function index()
	{
		return Inertia::render('Lot/Index', [
			'items' => Lot::with('author')
						->where('user_id', '!=', Auth::id())
						->orderBy('created_at', 'desc')
						->get()
		]);
	}

	public function myLots()
	{
		$lots = Auth::user()->lots()
					  ->with('author')
					  ->orderBy('created_at', 'desc')
					  ->get();

		return Inertia::render('Lot/Index', [
			'items' => $lots,
			'isMyLots' => true
		]);
	}

	protected function registerView(Lot $lot): void
	{
		$user = Auth::user();
		if (!$user || $user->id === $lot->user_id) return;

		$viewed = LotView::where('lot_id', $lot->id)
						 ->where('user_id', $user->id)
						 ->exists();

		if (!$viewed) {
			LotView::create([
				'lot_id' => $lot->id,
				'user_id' => $user->id,
				'viewed_at' => now(),
			]);

			$lot->increment('views');
		}
	}

	public function create()
	{
		return Inertia::render('Lot/Create');
	}

	public function store(Request $request)
	{
		$validated = $request->validate([
			'name' => 'required|string|max:255|unique:lots,name',
			'ends_at' => 'nullable|date|after:now', // можно задать при создании
		]);

		$lot = Lot::create([
			'name' => $validated['name'],
			'likes' => 0,
			'views' => 0,
			'user_id' => auth()->id(),
			'ends_at' => $validated['ends_at'] ?? now()->addDays(7)
		]);

		return redirect()->route('lots.show', $lot);
	}

	public function close(Lot $lot)
	{
		if (!$this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		if (!$lot->isActive()) {
			return back()->with('error', 'Торги уже завершены.');
		}

		$lot->close();
		return back()->with('success', 'Торги закрыты.');
	}

	public function reopen(Request $request, Lot $lot)
	{
		if (!$this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		$validated = $request->validate([
			'ends_at' => 'required|date|after:now',
		]);

		$lot->reopen(Carbon::parse($validated['ends_at']));
		return back()->with('success', 'Торги возобновлены до '.$lot->ends_at);
	}

	public function updateEndsAt(Request $request, Lot $lot)
	{
		if ($this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		if (!$lot->isActive() && !$lot->isNotStarted()) {
			return back()->with('error', 'Нельзя изменить дату завершенных торгов.');
		}

		$validated = $request->validate([
			'ends_at' => 'required|date|after:now',
		]);

		$lot->ends_at = Carbon::parse($validated['ends_at']);
		$lot->save();

		return back()->with('success', 'Дата окончания обновлена.');
	}

	public function show(Lot $lot)
	{
		$this->registerView($lot);

		$lot->load(['author', 'offers.user']);
		return Inertia::render('Lot/Show', [
			'lot' => $lot,
		]);
	}

	public function edit(Lot $lot)
	{
		if (!$this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		return Inertia::render('Lot/Edit', [
			'lot' => $lot,
		]);
	}

	public function update(Request $request, Lot $lot)
	{
		if (!$this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		$validated = $request->validate([
			'name' => [
				'required',
				'string',
				'max:255',
				Rule::unique('lots')->ignore($lot->id),
			],
			'ends_at' => 'nullable|date|after:now',
		]);

		$lot->update([
			'name' => $validated['name'],
			'ends_at' => $validated['ends_at'] ?? $lot->ends_at,
		]);

		return redirect()->route('lots.show', $lot)->with('success', 'Лот обновлён.');
	}

	public function destroy(Lot $lot)
	{
		if (!$this->authorize('owner', $lot)) abort(403, 'Недостаточно прав.');

		$lot->delete();

		return response()->json(null, 204);
	}
}
