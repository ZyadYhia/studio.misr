<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Every photo has its own print status (PRD 02 D2-53, schema.md, T-036).
 *
 * Laravel doesn't wrap SQLite migrations in a transaction, so each direction opens
 * its own: a failure halfway changes nothing, and the migration can be run again.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::transaction(function (): void {
            $this->refuseWhenPrintEventsExist();

            Schema::table('photo_numbers', function (Blueprint $table) {
                $table->string('print_status')->default('not_printed');
            });

            DB::table('photo_numbers')
                ->whereIn('entry_id', fn (Builder $query) => $query
                    ->select('id')
                    ->from('entries')
                    ->where('print_status', 'printed'))
                ->update(['print_status' => 'printed']);

            Schema::table('entries', function (Blueprint $table) {
                $table->dropColumn('print_status');
            });

            $this->recreatePrintEvents('photo_number_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::transaction(function (): void {
            $this->refuseWhenPrintEventsExist();

            Schema::table('entries', function (Blueprint $table) {
                $table->string('print_status')->default('not_printed');
            });

            // An entry is printed when it has all its photo numbers and all are printed (schema.md `entries`).
            DB::table('entries')
                ->where('photos_expected', fn (Builder $query) => $query
                    ->selectRaw('count(*)')
                    ->from('photo_numbers')
                    ->whereColumn('photo_numbers.entry_id', 'entries.id')
                    ->where('photo_numbers.print_status', 'printed'))
                ->whereNotExists(fn (Builder $query) => $query
                    ->from('photo_numbers')
                    ->whereColumn('photo_numbers.entry_id', 'entries.id')
                    ->where('photo_numbers.print_status', '!=', 'printed'))
                ->update(['print_status' => 'printed']);

            Schema::table('photo_numbers', function (Blueprint $table) {
                $table->dropColumn('print_status');
            });

            $this->recreatePrintEvents('entry_id');
        });
    }

    /**
     * A print event can't be moved between an entry and a photo without guessing
     * which photo it was, and history is never dropped silently.
     */
    private function refuseWhenPrintEventsExist(): void
    {
        if (DB::table('print_events')->exists()) {
            throw new RuntimeException(
                'The print_events table has rows, and they can\'t be moved between entries and photo numbers '
                .'without guessing which photo was printed. Nothing was changed (T-036).'
            );
        }
    }

    /**
     * SQLite can't swap a required foreign key in place, so the table, checked to
     * be empty, is created again with the new column.
     */
    private function recreatePrintEvents(string $foreignKey): void
    {
        Schema::drop('print_events');

        Schema::create('print_events', function (Blueprint $table) use ($foreignKey) {
            $table->id();
            $table->foreignId($foreignKey)->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('action');
            $table->timestamp('created_at');
        });
    }
};
