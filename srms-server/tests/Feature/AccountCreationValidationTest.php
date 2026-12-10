<?php

namespace Tests\Feature;

use App\Models\Admin\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountCreationValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_creation_accepts_na_suffix_and_na_middle_name(): void
    {
        $admin = $this->createAdmin();
        $unique = uniqid();

        $this->actingAs($admin, 'admin')
            ->postJson('/api/admin/teachers', [
                'teacherId' => "NA-TEACHER-$unique",
                'firstName' => 'Test',
                'middleName' => 'N/A',
                'lastName' => 'Teacher',
                'suffix' => 'N/A',
                'sex' => 'Male',
                'religion' => 'Roman Catholic',
                'ethnicGroup' => 'Tagalog',
                'tin' => '123-456-789',
                'fundSource' => 'DepEd',
                'position' => 'Teacher I',
                'natureOfAppointment' => 'Original',
                'hiringArrangement' => 'Permanent',
                'itemStatus' => 'Item',
                'classAdvisory' => 'Grade 1',
                'degreeFinished' => 'Bachelor',
                'minor' => 'English',
                'postGraduate' => 'Master',
                'prcSpecialization' => 'Education',
                'region' => 'Region I',
                'province' => 'Ilocos Norte',
                'cityMunicipality' => 'Batac City',
                'barangay' => 'Barangay 1',
                'contactNumber' => '09123456789',
                'username' => "na-teacher-$unique",
            ])
            ->assertOk();

        $this->assertDatabaseHas('teachers', [
            'teacher_id' => "NA-TEACHER-$unique",
            'middle_name' => 'N/A',
            'suffix' => null,
        ]);
    }

    public function test_staff_creation_accepts_na_suffix_and_na_middle_name(): void
    {
        $admin = $this->createAdmin();
        $unique = uniqid();

        $this->actingAs($admin, 'admin')
            ->postJson('/api/admin/staffs', [
                'staffId' => "NA-STAFF-$unique",
                'firstName' => 'Test',
                'middleName' => 'N/A',
                'lastName' => 'Staff',
                'suffix' => 'N/A',
                'sex' => 'Female',
                'religion' => 'Roman Catholic',
                'ethnicGroup' => 'Tagalog',
                'region' => 'Region I',
                'province' => 'Ilocos Norte',
                'cityMunicipality' => 'Batac City',
                'barangay' => 'Barangay 1',
                'tin' => '123-456-789',
                'fundSource' => 'DepEd',
                'position' => 'Staff',
                'natureOfAppointment' => 'Original',
                'hiringArrangement' => 'Permanent',
                'itemStatus' => 'Item',
                'degreeFinished' => 'Bachelor',
                'minor' => 'English',
                'postGraduate' => 'Master',
                'prcSpecialization' => 'Education',
                'username' => "na-staff-$unique",
            ])
            ->assertOk();

        $this->assertDatabaseHas('staffs', [
            'staff_id' => "NA-STAFF-$unique",
            'middle_name' => 'N/A',
            'suffix' => null,
        ]);
    }

    private function createAdmin(): Admin
    {
        return Admin::create([
            'username' => 'account-admin-' . uniqid(),
            'password' => 'password',
        ]);
    }
}
