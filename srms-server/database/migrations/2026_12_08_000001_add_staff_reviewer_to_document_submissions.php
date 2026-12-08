<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('document_submissions', function (Blueprint $table) {
            $table->foreignId('reviewed_by_staff_id')
                ->nullable()
                ->after('admin_id')
                ->constrained('staffs')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('document_submissions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('reviewed_by_staff_id');
        });
    }
};
