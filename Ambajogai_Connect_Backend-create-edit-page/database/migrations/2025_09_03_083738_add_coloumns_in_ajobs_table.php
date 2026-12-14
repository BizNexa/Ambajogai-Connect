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
        Schema::table('abjobs', function (Blueprint $table) {
            $table->text("image")->nullable();
            $table->text('job_type')->nullable();
            $table->unsignedBigInteger("user_id")->nullable();
            $table->foreign('user_id')->references('id')->on('users');
            $table->unsignedBigInteger("category_id")->nullable();
            $table->foreign('category_id')->references('id')->on('categories');
            $table->string('job_designation')->nullable();
            $table->string('job_description')->nullable();
            $table->string('job_contact_no')->nullable();
            $table->string('job_address')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('abjobs', function (Blueprint $table) {
            $table->dropColumn("image");
            $table->dropColumn("job_type");
            $table->dropColumn("category_id");
            $table->dropColumn("user_id");
            $table->dropColumn("job_designation");
            $table->dropColumn("job_description");
            $table->dropColumn("job_contact_no");
            $table->dropColumn("job_address");

        });
    }
};
