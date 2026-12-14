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
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('start_date');
            $table->date('event_date')->nullable();
            $table->time('event_time')->nullable();
            $table->renameColumn('youtube_link', 'link');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->renameColumn('link', 'youtube_link');
            $table->dropColumn('event_date');
            $table->dropColumn('event_time');
            $table->renameColumn('start_date', 'event_date');
        });
    }
};
