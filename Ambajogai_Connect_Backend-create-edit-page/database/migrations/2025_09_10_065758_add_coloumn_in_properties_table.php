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
        Schema::table('properties', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id');
            $table->text('image')->nullable();
            $table->text('title')->nullable();
            $table->text('full_location')->nullable();
            $table->string('properties_type')->nullable();
            $table->text('city')->nullable();
            $table->text('locality')->nullable();
            $table->text('price')->nullable();
            $table->text('landmark')->nullable();
            $table->text('address')->nullable();
            $table->text('description')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('user_id');
            $table->dropColumn('image');
            $table->dropColumn('title');
            $table->dropColumn('full_location');
            $table->dropColumn('properties_type');
            $table->dropColumn('description');
            $table->dropColumn('city');
            $table->dropColumn('price');
            $table->dropColumn('locality');
            $table->dropColumn('landmark');
            $table->dropColumn('address');
        });
    }
};
