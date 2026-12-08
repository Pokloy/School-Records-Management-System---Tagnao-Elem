<?php

namespace App\Services;

use App\Models\Admin\Admin;
use App\Models\Admin\Staff;
use App\Models\Notification;
use Illuminate\Database\Eloquent\Model;

class NotificationService
{
    public static function notify(
        Model $notifiable,
        string $type,
        string $title,
        string $message,
        ?array $data = null
    ): Notification {
        return Notification::create([
            'notifiable_type' => get_class($notifiable),
            'notifiable_id' => $notifiable->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'data' => $data,
        ]);
    }

    public static function notifyAdminsAndStaff(
        string $type,
        string $title,
        string $message,
        ?array $data = null
    ): void {
        $sendNotification = static fn (Model $recipient) => self::notify(
            $recipient,
            $type,
            $title,
            $message,
            $data
        );

        Admin::query()->each($sendNotification);
        Staff::query()->where('status', 'active')->each($sendNotification);
    }
}