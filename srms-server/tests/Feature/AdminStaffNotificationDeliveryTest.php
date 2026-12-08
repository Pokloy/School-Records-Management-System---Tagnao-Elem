<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use App\Models\Admin\Staff;
use App\Models\Admin\SubmissionRequest;
use App\Models\Admin\Teacher;
use App\Models\Notification;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminStaffNotificationDeliveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_document_requests_notify_admins_and_active_staff(): void
    {
        $admin = $this->createAdmin();
        $staff = $this->createStaff('active-staff');
        $inactiveStaff = $this->createStaff('inactive-staff', 'inactive');
        $teacher = $this->createTeacher();

        $this->actingAs($teacher, 'teacher')
            ->postJson('/api/teacher/document-requests', [
                'documentCode' => 'sf1',
                'purpose' => 'Prepare the school register.',
            ])
            ->assertCreated();

        $this->assertNotificationExists($admin, Notification::TYPE_DOCUMENT_REQUEST_SUBMITTED);
        $this->assertNotificationExists($staff, Notification::TYPE_DOCUMENT_REQUEST_SUBMITTED);
        $this->assertDatabaseMissing('notifications', [
            'notifiable_type' => Staff::class,
            'notifiable_id' => $inactiveStaff->id,
            'type' => Notification::TYPE_DOCUMENT_REQUEST_SUBMITTED,
        ]);

        $this->actingAs($staff, 'staff')
            ->getJson('/api/admin/notifications')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_submission_for_a_staff_created_request_notifies_admins_and_staff(): void
    {
        Storage::fake('public');
        $admin = $this->createAdmin();
        $staff = $this->createStaff('request-owner');
        $teacher = $this->createTeacher();
        $submissionRequest = SubmissionRequest::create([
            'request_code' => 'SR-'.uniqid(),
            'admin_id' => null,
            'created_by_staff_id' => $staff->id,
            'teacher_id' => $teacher->id,
            'document_code' => 'sf1',
            'document_name' => 'School Form 1',
            'due_date' => now()->addWeek()->toDateString(),
            'status' => SubmissionRequest::STATUS_REQUESTED,
        ]);

        $this->actingAs($teacher, 'teacher')
            ->post('/api/teacher/submission-requests/'.$submissionRequest->id.'/submit', [
                'file' => UploadedFile::fake()->create('sf1.pdf', 10, 'application/pdf'),
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $this->assertNotificationExists($admin, Notification::TYPE_DOCUMENT_SUBMITTED);
        $this->assertNotificationExists($staff, Notification::TYPE_DOCUMENT_SUBMITTED);
    }

    public function test_direct_submissions_notify_admins_and_staff_while_confirming_to_teacher(): void
    {
        Storage::fake('public');
        $admin = $this->createAdmin();
        $staff = $this->createStaff('review-staff');
        $teacher = $this->createTeacher();

        $this->actingAs($teacher, 'teacher')
            ->post('/api/teacher/document-submissions/direct', [
                'documentCode' => 'sf1',
                'documentName' => 'School Form 1',
                'file' => UploadedFile::fake()->create('sf1.pdf', 10, 'application/pdf'),
            ], ['Accept' => 'application/json'])
            ->assertSuccessful();

        $this->assertNotificationExists($admin, Notification::TYPE_DIRECT_SUBMISSION_RECEIVED);
        $this->assertNotificationExists($staff, Notification::TYPE_DIRECT_SUBMISSION_RECEIVED);
        $this->assertNotificationExists($teacher, Notification::TYPE_DIRECT_SUBMISSION_RECEIVED);
    }

    private function assertNotificationExists(Model $recipient, string $type): void
    {
        $this->assertDatabaseHas('notifications', [
            'notifiable_type' => get_class($recipient),
            'notifiable_id' => $recipient->getKey(),
            'type' => $type,
        ]);
    }

    private function createAdmin(): Admin
    {
        return Admin::create([
            'username' => 'admin-'.uniqid(),
            'password' => 'password',
        ]);
    }

    private function createStaff(string $username, string $status = 'active'): Staff
    {
        return Staff::create([
            'staff_id' => strtoupper($username),
            'first_name' => 'Sam',
            'last_name' => 'Staff',
            'username' => $username.'-'.uniqid(),
            'status' => $status,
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
