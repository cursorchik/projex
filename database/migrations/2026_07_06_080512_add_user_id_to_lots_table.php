<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
	public function up(): void
	{
		Schema::table('lots', function (Blueprint $table)
		{
			$table->foreignId('user_id')
				  ->constrained()
				  ->onDelete('restrict');
		});
	}

	public function down(): void
	{
		Schema::table('lots', function (Blueprint $table)
		{
			$table->dropForeign(['user_id']);
			$table->dropColumn('user_id');
		});
	}
};
