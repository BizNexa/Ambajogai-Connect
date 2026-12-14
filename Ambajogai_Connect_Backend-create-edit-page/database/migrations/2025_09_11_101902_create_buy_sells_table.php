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
        Schema::create('buy_sells', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->text('image')->nullable();
            $table->text('name')->nullable();
            $table->text('description')->nullable();
            $table->text('category')->nullable();
            $table->text('condition')->nullable();
            $table->text('price')->nullable();
            $table->text('city')->nullable();
            $table->text('state')->nullable();
            $table->text('contact_no')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('buy_sells');
    }
};
