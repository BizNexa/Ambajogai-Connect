<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('buy_sells_images', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('buy_sell_id');
            $table->foreign('buy_sell_id')->references('id')->on('buy_sells')->onDelete('cascade');
            $table->string('images')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('buy_sells_images');
    }
};
