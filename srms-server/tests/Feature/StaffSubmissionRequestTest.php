<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use App\Models\Admin\Staff;
use App\Models\Admin\SubmissionRequest;
use App\Models\Admin\Teacher;
use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffSubmissionRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_can_send_submission_requests_and_are_recorded_as_the_creator(): void
    {
        $staff = $this->createStaff('staff-sender');
        $teacher = $this->createTeacher();

        $this->actingAs($staff, 'staff')
            ->getJson('/api/admin/submission-requests/active-teachers')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($staff, 'staff')
            ->postJson('/api/admin/submission-requests', [
                'teacherIds' => [$teacher->id],
                'documentCode' => 'sf1',
                'dueDate' => now()->addWeek()->toDateString(),
                'notes' => 'Prepare the school register.',
                'isDraft' => false,
            ])
            ->assertCreated()
            ->assertJsonPath('request.status', SubmissionRequest::STATUS_REQUESTED);

        $this->assertDatabaseHas('submission_requests', [
            'teacher_id' => $teacher->id,
            'admin_id' => null,
            'created_by_staff_id' => $staff->id,
            'status' => SubmissionRequest::STATUS_REQUESTED,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'actor_type' => Staff::class,
            'actor_id' => $staff->id,
            'actor_role' => AuditLog::ROLE_STAFF,
            'action' => AuditLog::ACT_SUBMISSION_REQ_SENT,
        ]);
    }

    public function test_admin_can_still_send_submission_requests(): void
    {
        $admin = Admin::create([
            'username' => 'admin-sender',
            'password' => 'password',
        ]);
        $teacher = $this->createTeacher();

        $this->actingAs($admin, 'admin')
            ->postJson('/api/admin/submission-requests', [
                'teacherIds' => [$teacher->id],
                'documentCode' => 'sf1',
                'dueDate' => now()->addWeek()->toDateString(),
                'isDraft' => false,
            ])
            ->assertCreated();

        $this->assertDatabaseHas('submission_requests', [
            'teacher_id' => $teacher->id,
            'admin_id' => $admin->id,
            'created_by_staff_id' => null,
            'status' => SubmissionRequest::STATUS_REQUESTED,
        ]);
    }

    public function test_staff_can_save_and_list_only_their_own_submission_request_drafts(): void
    {
        $staff = $this->createStaff('staff-drafter');
        $otherStaff = $this->createStaff('staff-other');
        $teacher = $this->createTeacher();

        $draftResponse = $this->actingAs($staff, 'staff')
            ->postJson('/api/admin/submission-requests', [
                'teacherIds' => [$teacher->id],
                'documentCode' => 'sf1',
                'notes' => 'Draft instructions.',
                'isDraft' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('request.status', SubmissionRequest::STATUS_DRAFT);
        $draftId = $draftResponse->json('request.id');

        $this->assertDatabaseHas('submission_requests', [
            'teacher_id' => $teacher->id,
            'admin_id' => null,
            'created_by_staff_id' => $staff->id,
            'status' => SubmissionRequest::STATUS_DRAFT,
        ]);

        $this->actingAs($staff, 'staff')
            ->getJson('/api/admin/submission-requests?status=Draft')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($otherStaff, 'staff')
            ->getJson('/api/admin/submission-requests?status=Draft')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($otherStaff, 'staff')
            ->getJson("/api/admin/submission-requests/{$draftId}")
            ->assertForbidden();
    }

    private function createStaff(string $username): Staff
    {
        return Staff::create([
            'staff_id' => strtoupper($username),
            'first_name' => 'Sam',
            'last_name' => 'Staff',
            'username' => $username,
            'status' => 'active',
        ]);
    }

    private function createTeacher(): Teacher
    {
        return Teacher::create([
            'teacher_id' => 'T-'.uniqid(),
            'first_name' => 'Taylor',
            'last_name' => 'Teacher',
            'username' => 'teacher-'.uniqid(),
            'position' => 'Teacher',
            'class_advisory' => 'Grade 1',
            'status' => 'active',
        ]);
    }
}
