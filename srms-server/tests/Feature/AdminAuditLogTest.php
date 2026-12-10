<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAuditLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_audit_logs_include_and_filter_staff_roles(): void
    {
        $admin = Admin::create([
            'username' => 'audit-admin',
            'password' => 'password',
        ]);

        $this->createLog(AuditLog::ROLE_ADMIN, 'Admin activity');
        $this->createLog(AuditLog::ROLE_STAFF, 'Canonical staff activity');
        $this->createLog('staff', 'Legacy staff activity');
        $this->createLog(AuditLog::ROLE_TEACHER, 'Teacher activity');

        $this->actingAs($admin, 'admin')
            ->getJson('/api/admin/audit-logs?role=Staff')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment([
                'actor_role' => AuditLog::ROLE_STAFF,
                'description' => 'Canonical staff activity',
            ])
            ->assertJsonFragment([
                'actor_role' => AuditLog::ROLE_STAFF,
                'description' => 'Legacy staff activity',
            ])
            ->assertJsonMissing(['description' => 'Admin activity'])
            ->assertJsonMissing(['description' => 'Teacher activity']);

        $this->actingAs($admin, 'admin')
            ->getJson('/api/admin/audit-logs/meta')
            ->assertOk()
            ->assertJsonFragment(['roles' => [
                AuditLog::ROLE_ADMIN,
                AuditLog::ROLE_STAFF,
                AuditLog::ROLE_TEACHER,
            ]]);
    }

    private function createLog(string $role, string $description): void
    {
        AuditLog::create([
            'actor_name' => 'Test User',
            'actor_role' => $role,
            'action' => 'test.action',
            'category' => AuditLog::CAT_AUTH,
            'description' => $description,
            'status' => AuditLog::STATUS_SUCCESS,
        ]);
    }
}
