<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
	public function up(): void
	{
		DB::table('lots')->truncate();

		Schema::create('lots', function (Blueprint $table)
		{
			$table->id();
			$table->string('name')->unique();
			$table->timestamps();
			$table->integer('likes')->default(0);
			$table->integer('views')->default(0);
		});
	}

	public function down(): void
	{
		Schema::dropIfExists('lots');
	}
};
