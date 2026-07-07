<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
	public function up(): void
	{
		Schema::table('offers', function (Blueprint $table) {
			$table->dropForeign('offers_user_id_foreign');
			$table->dropForeign('offers_lots_id_foreign');
		});

		Schema::table('offers', function (Blueprint $table) {
			$table->dropUnique('user_id_lots_id');
			$table->index(['user_id', 'lots_id']);
		});

		Schema::table('offers', function (Blueprint $table) {
			$table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
			$table->foreign('lots_id')->references('id')->on('lots')->onDelete('cascade');
		});
	}

	public function down(): void
	{
		Schema::table('offers', function (Blueprint $table) {
			$table->dropForeign('offers_user_id_foreign');
			$table->dropForeign('offers_lots_id_foreign');
		});

		Schema::table('offers', function (Blueprint $table) {
			$table->dropIndex(['user_id', 'lots_id']);
			$table->unique(['user_id', 'lots_id'], 'user_id_lots_id');
		});

		Schema::table('offers', function (Blueprint $table) {
			$table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
			$table->foreign('lots_id')->references('id')->on('lots')->onDelete('cascade');
		});
	}
};
