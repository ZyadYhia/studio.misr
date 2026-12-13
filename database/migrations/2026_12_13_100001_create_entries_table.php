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
        // Entries are never deleted (PRD 00 D12): no soft deletes.
        Schema::create('entries', function (Blueprint $table) {
            $table->id();
            $table->string('mobile', 11)->nullable();
            $table->text('name');
            $table->text('extra_1')->nullable();
            $table->text('extra_2')->nullable();
            $table->unsignedInteger('photos_expected')->default(1);
            $table->string('print_status')->default('not_printed');
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('entries');
    }
};
