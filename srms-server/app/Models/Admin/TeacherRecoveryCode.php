<?php

namespace App\Models\Admin;

use Illuminate\Database\Eloquent\Model;

class TeacherRecoveryCode extends Model
{
    protected $fillable = [
        'teacher_id',
        'code_hash',
        'used_at',
    ];

    protected function casts(): array
    {
        return [
            'used_at' => 'datetime',
        ];
    }
}
