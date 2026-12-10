<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Admin\Teacher;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'category' => [
                'sometimes',
                'string',
                Rule::in([
                    'All',
                    AuditLog::CAT_AUTH,
                    AuditLog::CAT_USER_MGMT,
                    AuditLog::CAT_DOC_REQUESTS,
                    AuditLog::CAT_SUBMISSIONS,
                    AuditLog::CAT_SCHOOL_FORMS,
                    AuditLog::CAT_SYSTEM,
                ]),
            ],
            'status' => ['sometimes', 'string', Rule::in(['All', AuditLog::STATUS_SUCCESS, AuditLog::STATUS_FAILED])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        /** @var Teacher $teacher */
        $teacher = $request->user('teacher');

        $query = AuditLog::query()
            ->where('actor_type', get_class($teacher))
            ->where('actor_id', $teacher->id)
            ->where('actor_role', AuditLog::ROLE_TEACHER)
            ->orderByDesc('created_at');

        $category = $filters['category'] ?? 'All';
        if ($category !== 'All') {
            $query->where('category', $category);
        }

        $status = $filters['status'] ?? 'All';
        if ($status !== 'All') {
            $query->where('status', $status);
        }

        $search = trim($filters['search'] ?? '');
        if ($search !== '') {
            $query->where(function ($searchQuery) use ($search) {
                $searchQuery
                    ->where('description', 'like', '%'.$search.'%')
                    ->orWhere('action', 'like', '%'.$search.'%')
                    ->orWhere('subject_label', 'like', '%'.$search.'%');
            });
        }

        $logs = $query->paginate($filters['per_page'] ?? 20);
        $logs->getCollection()->transform(fn (AuditLog $log) => [
            'id' => $log->id,
            'action' => $log->action,
            'category' => $log->category,
            'description' => $log->description,
            'subject_label' => $log->subject_label,
            'status' => $log->status,
            'metadata' => $log->metadata,
            'created_at' => $log->created_at?->toIso8601String(),
        ]);

        return response()->json($logs);
    }
}
