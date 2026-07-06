<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
	public function up(): void
	{
		Schema::create('offers', function (Blueprint $table)
		{
			$table->id();
			$table->timestamps();
			$table->foreignId('user_id')->constrained('users');
			$table->foreignId('lots_id')->constrained('lots');
			$table->tinyText('money');
			$table->unique(['user_id', 'lots_id'], 'user_id_lots_id');
		});
	}

	public function down(): void
	{
		Schema::dropIfExists('offers');
	}
};
