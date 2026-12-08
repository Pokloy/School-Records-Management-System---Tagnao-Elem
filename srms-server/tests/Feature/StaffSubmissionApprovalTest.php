<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use App\Models\Admin\DocumentSubmission;
use App\Models\Admin\Staff;
use App\Models\Admin\SubmissionRequest;
use App\Models\Admin\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffSubmissionApprovalTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_can_mark_submission_under_review_without_using_admin_foreign_key(): void
    {
        $admin = $this->createAdmin();
        $teacher = $this->createTeacher();
        $submission = $this->createSubmission($admin, $teacher, 'STAFF-REVIEW');

        $this->createStaff('staff-one');
        $staff = $this->createStaff('staff-reviewer');

        $this->actingAs($staff, 'staff')
            ->postJson("/api/admin/document-submissions/{$submission->id}/mark-under-review")
            ->assertOk()
            ->assertJsonPath('submission.status', DocumentSubmission::STATUS_UNDER_REVIEW);

        $this->assertDatabaseHas('document_submissions', [
            'id' => $submission->id,
            'status' => DocumentSubmission::STATUS_UNDER_REVIEW,
            'admin_id' => null,
            'reviewed_by_staff_id' => $staff->id,
        ]);
    }

    public function test_admin_review_still_uses_the_admin_foreign_key(): void
    {
        $admin = $this->createAdmin();
        $teacher = $this->createTeacher();
        $submission = $this->createSubmission($admin, $teacher, 'ADMIN-REVIEW');

        $this->actingAs($admin, 'admin')
            ->postJson("/api/admin/document-submissions/{$submission->id}/mark-under-review")
            ->assertOk();

        $this->assertDatabaseHas('document_submissions', [
            'id' => $submission->id,
            'admin_id' => $admin->id,
            'reviewed_by_staff_id' => null,
        ]);
    }

    private function createAdmin(): Admin
    {
        return Admin::create([
            'username' => 'admin-'.uniqid(),
            'password' => 'password',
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

    private function createSubmission(Admin $admin, Teacher $teacher, string $suffix): DocumentSubmission
    {
        $request = SubmissionRequest::create([
            'request_code' => "SR-{$suffix}",
            'admin_id' => $admin->id,
            'teacher_id' => $teacher->id,
            'document_code' => 'sf1',
            'document_name' => 'School Register',
            'due_date' => now()->addWeek()->toDateString(),
            'status' => SubmissionRequest::STATUS_SUBMITTED,
        ]);

        return DocumentSubmission::create([
            'submission_code' => "SUB-{$suffix}",
            'submission_request_id' => $request->id,
            'teacher_id' => $teacher->id,
            'document_code' => 'sf1',
            'document_name' => 'School Register',
            'original_name' => 'register.pdf',
            'stored_name' => 'register.pdf',
            'file_path' => "submissions/{$suffix}.pdf",
            'mime_type' => 'application/pdf',
            'file_size' => 100,
            'status' => DocumentSubmission::STATUS_SUBMITTED,
            'submitted_at' => now(),
        ]);
    }
}
