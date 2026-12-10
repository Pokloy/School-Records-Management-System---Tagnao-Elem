<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use App\Models\Admin\Staff;
use App\Models\Admin\StaffRecoveryCode;
use App\Models\Admin\Teacher;
use App\Models\Admin\TeacherRecoveryCode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountRecoveryCodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_regenerate_teacher_recovery_codes(): void
    {
        $admin = $this->createAdmin();
        $teacher = $this->createTeacher();

        $this->actingAs($admin, 'admin')
            ->postJson("/api/admin/teachers/{$teacher->id}/recovery-codes/regenerate")
            ->assertOk()
            ->assertJsonCount(10, 'recovery_codes');

        $this->assertDatabaseCount('teacher_recovery_codes', 10);
        $this->assertSame(
            10,
            TeacherRecoveryCode::where('teacher_id', $teacher->id)->whereNull('used_at')->count()
        );
    }

    public function test_admin_can_regenerate_staff_recovery_codes_and_invalidate_previous_codes(): void
    {
        $admin = $this->createAdmin();
        $staff = $this->createStaff();

        StaffRecoveryCode::create([
            'staff_id' => $staff->id,
            'code_hash' => hash('sha256', 'OLD-CODE-CODE'),
        ]);

        $this->actingAs($admin, 'admin')
            ->postJson("/api/admin/staffs/{$staff->id}/recovery-codes/regenerate")
            ->assertOk()
            ->assertJsonCount(10, 'recovery_codes');

        $this->assertDatabaseMissing('staff_recovery_codes', [
            'code_hash' => hash('sha256', 'OLD-CODE-CODE'),
        ]);
        $this->assertDatabaseCount('staff_recovery_codes', 10);
    }

    public function test_recovery_codes_cannot_be_regenerated_for_inactive_accounts(): void
    {
        $admin = $this->createAdmin();
        $teacher = $this->createTeacher('inactive');

        $this->actingAs($admin, 'admin')
            ->postJson("/api/admin/teachers/{$teacher->id}/recovery-codes/regenerate")
            ->assertUnprocessable();

        $this->assertDatabaseCount('teacher_recovery_codes', 0);
    }

    private function createAdmin(): Admin
    {
        return Admin::create([
            'username' => 'recovery-admin-' . uniqid(),
            'password' => 'password',
        ]);
    }

    private function createTeacher(string $status = 'active'): Teacher
    {
        return Teacher::create([
            'teacher_id' => 'REC-TEACHER-' . uniqid(),
            'first_name' => 'Recovery',
            'last_name' => 'Teacher',
            'username' => 'recovery-teacher-' . uniqid(),
            'position' => 'Teacher I',
            'class_advisory' => 'Grade 1',
            'status' => $status,
        ]);
    }

    private function createStaff(): Staff
    {
        return Staff::create([
            'staff_id' => 'REC-STAFF-' . uniqid(),
            'first_name' => 'Recovery',
            'last_name' => 'Staff',
            'username' => 'recovery-staff-' . uniqid(),
            'status' => 'active',
        ]);
    }
}
