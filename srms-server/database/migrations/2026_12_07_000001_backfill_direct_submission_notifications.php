<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const TEACHER_TYPE = 'App\\Models\\Admin\\Teacher';
    private const NOTIFICATION_TYPE = 'DirectSubmissionReceived';

    public function up(): void
    {
        $existing = DB::table('notifications')
            ->where('notifiable_type', self::TEACHER_TYPE)
            ->where('type', self::NOTIFICATION_TYPE)
            ->get(['notifiable_id', 'data']);

        $notified = [];
        foreach ($existing as $notification) {
            $data = json_decode($notification->data ?? '[]', true);
            if (isset($data['submission_id'])) {
                $notified[$notification->notifiable_id][$data['submission_id']] = true;
            }
        }

        DB::table('document_submissions')
            ->whereNull('submission_request_id')
            ->orderBy('id')
            ->chunk(500, function ($submissions) use (&$notified) {
                foreach ($submissions as $submission) {
                    if (isset($notified[$submission->teacher_id][$submission->id])) {
                        continue;
                    }

                    $documentName = $submission->document_name ?: 'Document';
                    $now = now();

                    DB::table('notifications')->insert([
                        'notifiable_type' => self::TEACHER_TYPE,
                        'notifiable_id' => $submission->teacher_id,
                        'type' => self::NOTIFICATION_TYPE,
                        'title' => 'Direct Submission Received',
                        'message' => "Your {$documentName} direct submission was received.",
                        'data' => json_encode([
                            'submission_id' => $submission->id,
                            'submission_code' => $submission->submission_code,
                            'document_name' => $documentName,
                            'link' => '/direct-submissions',
                        ]),
                        'read_at' => null,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);

                    $notified[$submission->teacher_id][$submission->id] = true;
                }
            });
    }

    public function down(): void
    {
        // Preserve user notification history on rollback.
    }
};
