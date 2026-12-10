<?php

namespace App\Services;

use App\Models\Admin\StaffActivationCode;
use App\Models\Admin\StaffRecoveryCode;
use App\Models\Admin\TeacherActivationCode;
use App\Models\Admin\TeacherRecoveryCode;
use Illuminate\Support\Facades\DB;

class ActivationCodeService
{
    private const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    public function generateFor(int $teacherId): string
    {
        do {
            $code = $this->randomCode();
            $hash = hash('sha256', $code);
        } while (TeacherActivationCode::where('code_hash', $hash)->exists());

        TeacherActivationCode::create([
            'teacher_id' => $teacherId,
            'code_hash' => $hash,
            'status' => 'unused',
        ]);

        return $code;
    }

    public function generateForStaff(int $staffId): string
    {
        do {
            $code = $this->randomCode();
            $hash = hash('sha256', $code);
        } while (
            StaffActivationCode::where('code_hash', $hash)->exists()
            || TeacherActivationCode::where('code_hash', $hash)->exists()
        );

        StaffActivationCode::create([
            'staff_id' => $staffId,
            'code_hash' => $hash,
            'status' => 'unused',
        ]);

        return $code;
    }

    public function regenerateTeacherRecoveryCodes(int $teacherId): array
    {
        return DB::transaction(function () use ($teacherId) {
            TeacherRecoveryCode::where('teacher_id', $teacherId)->delete();

            return collect(range(1, 10))->map(
                fn () => $this->createTeacherRecoveryCode($teacherId)
            )->all();
        });
    }

    public function regenerateStaffRecoveryCodes(int $staffId): array
    {
        return DB::transaction(function () use ($staffId) {
            StaffRecoveryCode::where('staff_id', $staffId)->delete();

            return collect(range(1, 10))->map(
                fn () => $this->createStaffRecoveryCode($staffId)
            )->all();
        });
    }

    private function randomCode(): string
    {
        $part = fn () => collect(range(1, 4))
            ->map(fn () => self::CHARS[random_int(0, strlen(self::CHARS) - 1)])
            ->implode('');

        return $part() . '-' . $part();
    }

    private function createTeacherRecoveryCode(int $teacherId): string
    {
        do {
            $code = $this->randomRecoveryCode();
            $hash = hash('sha256', $code);
        } while (
            TeacherRecoveryCode::where('code_hash', $hash)->exists()
            || StaffRecoveryCode::where('code_hash', $hash)->exists()
        );

        TeacherRecoveryCode::create([
            'teacher_id' => $teacherId,
            'code_hash' => $hash,
        ]);

        return $code;
    }

    private function createStaffRecoveryCode(int $staffId): string
    {
        do {
            $code = $this->randomRecoveryCode();
            $hash = hash('sha256', $code);
        } while (
            StaffRecoveryCode::where('code_hash', $hash)->exists()
            || TeacherRecoveryCode::where('code_hash', $hash)->exists()
        );

        StaffRecoveryCode::create([
            'staff_id' => $staffId,
            'code_hash' => $hash,
        ]);

        return $code;
    }

    private function randomRecoveryCode(): string
    {
        $part = fn () => collect(range(1, 4))
            ->map(fn () => self::CHARS[random_int(0, strlen(self::CHARS) - 1)])
            ->implode('');

        return $part() . '-' . $part() . '-' . $part();
    }
}