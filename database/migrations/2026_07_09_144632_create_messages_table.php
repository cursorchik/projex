<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
		Schema::create('messages', function (Blueprint $table) {
			$table->id();
			$table->foreignId('chat_room_id')->constrained()->onDelete('restrict');
			$table->foreignId('user_id')->constrained()->onDelete('restrict');
			$table->text('body');
			$table->timestamps();
		});
    }

    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
