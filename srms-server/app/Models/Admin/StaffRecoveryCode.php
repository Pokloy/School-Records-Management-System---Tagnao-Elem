<?php

namespace App\Models\Admin;

use Illuminate\Database\Eloquent\Model;

class StaffRecoveryCode extends Model
{
    protected $fillable = [
        'staff_id',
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
