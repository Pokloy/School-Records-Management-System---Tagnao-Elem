<?php

namespace Tests\Feature;

use App\Models\Admin\Teacher;
use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TeacherActivityLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_activity_logs_only_include_the_authenticated_teachers_records(): void
    {
        $teacher = $this->createTeacher('teacher-one');
        $otherTeacher = $this->createTeacher('teacher-two');

        $this->createActivity($teacher, 'My profile was updated.', ['field' => 'profile_picture']);
        $this->createActivity($otherTeacher, 'Another teacher submitted a document.');

        $this->actingAs($teacher, 'teacher')
            ->getJson('/api/teacher/activity-logs?search=&category=All&status=All&page=1&per_page=20')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'My profile was updated.')
            ->assertJsonPath('data.0.metadata.field', 'profile_picture');
    }

    public function test_activity_logs_require_teacher_authentication(): void
    {
        $this->getJson('/api/teacher/activity-logs')->assertUnauthorized();
    }

    private function createTeacher(string $username): Teacher
    {
        return Teacher::create([
            'teacher_id' => strtoupper($username),
            'first_name' => 'Test',
            'last_name' => 'Teacher',
            'username' => $username,
            'password' => Hash::make('password'),
            'position' => 'Teacher',
            'class_advisory' => 'Grade 1',
            'status' => 'active',
        ]);
    }

    private function createActivity(Teacher $teacher, string $description, ?array $metadata = null): AuditLog
    {
        return AuditLog::create([
            'actor_type' => Teacher::class,
            'actor_id' => $teacher->id,
            'actor_name' => $teacher->full_name,
            'actor_role' => AuditLog::ROLE_TEACHER,
            'action' => 'teacher.test',
            'category' => AuditLog::CAT_USER_MGMT,
            'description' => $description,
            'status' => AuditLog::STATUS_SUCCESS,
            'metadata' => $metadata,
        ]);
    }
}
