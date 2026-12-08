<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('submission_requests', function (Blueprint $table) {
            $table->dropForeign(['admin_id']);
        });

        Schema::table('submission_requests', function (Blueprint $table) {
            $table->foreignId('admin_id')->nullable()->change();
            $table->foreignId('created_by_staff_id')
                ->nullable()
                ->after('admin_id')
                ->constrained('staffs')
                ->nullOnDelete();
        });

        Schema::table('submission_requests', function (Blueprint $table) {
            $table->foreign('admin_id')
                ->references('id')
                ->on('admins')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        if (DB::table('submission_requests')->whereNull('admin_id')->exists()) {
            throw new \RuntimeException(
                'Cannot roll back Staff submission-request ownership while Staff-created requests exist.'
            );
        }

        Schema::table('submission_requests', function (Blueprint $table) {
            $table->dropForeign(['admin_id']);
            $table->dropConstrainedForeignId('created_by_staff_id');
        });

        Schema::table('submission_requests', function (Blueprint $table) {
            $table->foreignId('admin_id')->nullable(false)->change();
            $table->foreign('admin_id')
                ->references('id')
                ->on('admins')
                ->cascadeOnDelete();
        });
    }
};
