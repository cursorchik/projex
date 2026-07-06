<?php

namespace App\Http\Controllers;

use App\Models\Lot;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class LotController extends Controller
{
	public function index()
	{
		return Inertia::render('Lot/Index', [
			'items' => Lot::all()
		]);
	}

	public function create()
	{
		return Inertia::render('Lot/Create');
	}

	public function store(Request $request)
	{
		$validated = $request->validate([
			'name' => ['required', 'string', 'max:255', 'unique:lots,name'],
		]);

		Lot::create([
			'name' => $validated['name'],
			'likes' => 0,
			'views' => 0,
		]);

		return redirect()->route('lots.index');
	}

	public function show(Lot $lot)
	{
		return response()->json($lot);
	}

	public function edit(Lot $lot)
	{
		return view('lots.edit', compact('lot'));
	}

	public function update(Request $request, Lot $lot)
	{
		$validated = $request->validate([
			'name' => [
				'required',
				'string',
				'max:255',
				Rule::unique('lots')->ignore($lot->id)
			],
		]);

		$lot->update($validated);

		return response()->json($lot);
	}

	public function destroy(Lot $lot)
	{
		$lot->delete();

		return response()->json(null, 204);
	}
}
