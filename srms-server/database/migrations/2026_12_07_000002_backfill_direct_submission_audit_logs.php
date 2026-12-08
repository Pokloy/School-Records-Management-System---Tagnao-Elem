<?php

use App\Models\Admin\DocumentSubmission;
use App\Models\Admin\Teacher;
use App\Models\AuditLog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DocumentSubmission::query()
            ->whereNull('submission_request_id')
            ->with('teacher')
            ->chunkById(500, function ($submissions) {
                $alreadyLogged = DB::table('audit_logs')
                    ->where('actor_type', Teacher::class)
                    ->where('action', AuditLog::ACT_DIRECT_SUBMISSION_SUBMITTED)
                    ->where('subject_type', DocumentSubmission::class)
                    ->whereIn('subject_id', $submissions->pluck('id'))
                    ->get(['subject_id', 'actor_id'])
                    ->keyBy('subject_id');

                foreach ($submissions as $submission) {
                    $teacher = $submission->teacher;
                    if (! $teacher) {
                        continue;
                    }

                    if ((int) ($alreadyLogged->get($submission->id)?->actor_id) === (int) $teacher->id) {
                        continue;
                    }

                    $now = $submission->submitted_at ?? $submission->created_at ?? now();

                    DB::table('audit_logs')->insert([
                        'actor_type' => get_class($teacher),
                        'actor_id' => $teacher->id,
                        'actor_name' => $teacher->full_name,
                        'actor_role' => AuditLog::ROLE_TEACHER,
                        'action' => AuditLog::ACT_DIRECT_SUBMISSION_SUBMITTED,
                        'category' => AuditLog::CAT_SUBMISSIONS,
                        'description' => 'Teacher "'.$teacher->username.'" submitted a direct document submission for '.($submission->document_name ?: 'Document').'.',
                        'subject_type' => DocumentSubmission::class,
                        'subject_id' => $submission->id,
                        'subject_label' => $submission->submission_code,
                        'status' => AuditLog::STATUS_SUCCESS,
                        'metadata' => null,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });
    }

    public function down(): void
    {
        // Preserve historical activity records on rollback.
    }
};
