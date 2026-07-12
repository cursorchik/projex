<?php

namespace App\Http\Controllers;

use App\Helpers\NotificationHelper;
use App\Models\Lot;
use App\Models\LotView;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class LotController extends Controller
{
	public function index(Request $request)
	{
		$query = Lot::with('author')
					->where('user_id', '!=', Auth::id());

		$this->applyFilters($query, $request);

		return Inertia::render('Lot/Index', [
			'items' => $query->orderBy('created_at', 'desc')->get(),
			'filters' => $request->only(['search', 'status', 'sort', 'direction', 'author_id']),
			'authors' => User::orderBy('name')->get(['id', 'name']),
		]);
	}

	public function myLots(Request $request)
	{
		$query = Auth::user()->lots()->with('author');

		$this->applyFilters($query, $request);

		return Inertia::render('Lot/Index', [
			'items' => $query->orderBy('created_at', 'desc')->get(),
			'isMyLots' => true,
			'filters' => $request->only(['search', 'status', 'sort', 'direction']),
		]);
	}

	protected function applyFilters($query, Request $request): void
	{
		if ($search = $request->input('search')) {
			$query->where('name', 'like', "%{$search}%")->orWhere('description', 'like', "%{$search}%");
		}

		if ($status = $request->input('status')) {
			if ($status === 'active') {
				$query->where('ends_at', '>', now())->whereNotNull('ends_at');
			} elseif ($status === 'closed') {
				$query->where('ends_at', '<', now());
			} elseif ($status === 'not_started') {
				$query->whereNull('ends_at');
			}
		}

		if ($authorId = $request->input('author_id')) {
			$query->where('user_id', $authorId);
		}

		$sort = $request->input('sort', 'created_at');
		$direction = $request->input('direction', 'desc');
		$allowedSorts = ['name', 'created_at', 'likes', 'views', 'ends_at'];

		if (in_array($sort, $allowedSorts)) {
			$query->orderBy($sort, $direction);
		}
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
			'description' => 'nullable|string|max:5000',
			'ends_at' => 'nullable|date|after:now',
		]);

		$lot = Lot::create([
			'name' => $validated['name'],
			'description' => $validated['description'],
			'likes' => 0,
			'views' => 0,
			'user_id' => auth()->id(),
			'ends_at' => $validated['ends_at'] ?? now()->addDays(7),
		]);

		return redirect()->route('lots.show', $lot);
	}

	public function close(Lot $lot)
	{
		Gate::authorize('owner', $lot);

		if (!$lot->isActive()) {
			return back()->with('error', 'Торги уже завершены.');
		}

		$lot->close();

		NotificationHelper::notifyLotAuthor(
			$lot,
			"Торги по вашему лоту «{$lot->name}» были закрыты.",
			'lot_closed'
		);

		return back()->with('success', 'Торги закрыты.');
	}

	public function reopen(Request $request, Lot $lot)
	{
		Gate::authorize('owner', $lot);

		$validated = $request->validate([
			'ends_at' => 'required|date|after:now',
		]);

		$lot->reopen(Carbon::parse($validated['ends_at']));

		NotificationHelper::notifyLotAuthor(
			$lot,
			"Торги по вашему лоту «{$lot->name}» были возобновлены до {$lot->ends_at}.",
			'lot_reopened'
		);

		return back()->with('success', 'Торги возобновлены до ' . $lot->ends_at);
	}

	public function updateEndsAt(Request $request, Lot $lot)
	{
		Gate::authorize('owner', $lot);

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

		$lot->load(['author', 'offers.user', 'chatRoom']);
		return Inertia::render('Lot/Show', [
			'lot' => $lot,
		]);
	}

	public function edit(Lot $lot)
	{
		Gate::authorize('owner', $lot);

		return Inertia::render('Lot/Edit', [
			'lot' => $lot,
		]);
	}

	public function update(Request $request, Lot $lot)
	{
		Gate::authorize('owner', $lot);

		$validated = $request->validate([
			'name' => [
				'required',
				'string',
				'max:255',
				Rule::unique('lots')->ignore($lot->id),
			],
			'description' => 'nullable|string|max:5000',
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
		Gate::authorize('owner', $lot);

		$lot->delete();

		return response()->json(null, 204);
	}
}
