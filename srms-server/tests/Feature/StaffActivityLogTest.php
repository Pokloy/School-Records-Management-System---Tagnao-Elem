<?php

namespace Tests\Feature;

use App\Models\Admin\Staff;
use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffActivityLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_activity_logs_only_include_the_authenticated_staff_records_and_allow_filters(): void
    {
        $staff = $this->createStaff('staff-one');
        $otherStaff = $this->createStaff('staff-two');

        $this->createActivity(
            $staff,
            'My profile was updated.',
            AuditLog::CAT_USER_MGMT,
            AuditLog::STATUS_SUCCESS,
            ['field' => 'profile_picture']
        );
        $this->createActivity($staff, 'My sign-in failed.', AuditLog::CAT_AUTH, AuditLog::STATUS_FAILED);
        $this->createActivity($otherStaff, 'Another staff profile was updated.');

        AuditLog::create([
            'actor_type' => \App\Models\Admin\Teacher::class,
            'actor_id' => $staff->id,
            'actor_name' => 'Teacher',
            'actor_role' => 'Teacher',
            'action' => 'teacher.test',
            'category' => AuditLog::CAT_USER_MGMT,
            'description' => 'A teacher profile was updated.',
            'status' => AuditLog::STATUS_SUCCESS,
        ]);

        $this->actingAs($staff, 'staff')
            ->getJson('/api/staff/activity-logs?search=&category=All&status=All&page=1&per_page=20')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment(['description' => 'My sign-in failed.'])
            ->assertJsonFragment(['metadata' => ['field' => 'profile_picture']])
            ->assertJsonMissing(['description' => 'Another staff profile was updated.'])
            ->assertJsonMissing(['description' => 'A teacher profile was updated.']);

        $this->actingAs($staff, 'staff')
            ->getJson('/api/staff/activity-logs?search=profile&category=User%20Management&status=success')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['description' => 'My profile was updated.']);
    }

    public function test_staff_activity_logs_require_staff_authentication(): void
    {
        $this->getJson('/api/staff/activity-logs')->assertUnauthorized();
    }

    private function createStaff(string $username): Staff
    {
        return Staff::create([
            'staff_id' => strtoupper($username),
            'first_name' => 'Test',
            'last_name' => 'Staff',
            'username' => $username,
            'status' => 'active',
        ]);
    }

    private function createActivity(
        Staff $staff,
        string $description,
        string $category = AuditLog::CAT_USER_MGMT,
        string $status = AuditLog::STATUS_SUCCESS,
        ?array $metadata = null
    ): AuditLog {
        return AuditLog::create([
            'actor_type' => Staff::class,
            'actor_id' => $staff->id,
            'actor_name' => $staff->full_name,
            'actor_role' => 'staff',
            'action' => 'staff.test',
            'category' => $category,
            'description' => $description,
            'status' => $status,
            'metadata' => $metadata,
        ]);
    }
}
