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
        Schema::create('photo_numbers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entry_id')->index()->constrained()->restrictOnDelete();
            $table->string('prefix');
            $table->string('number')->index();
            $table->string('full_number');
            $table->foreignId('assigned_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photo_numbers');
    }
};
