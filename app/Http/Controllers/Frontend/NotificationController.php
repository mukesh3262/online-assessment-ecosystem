<?php

namespace App\Http\Controllers\Frontend;

use App\Enum\ExamStatusEnum;
use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(){
        $notifications = auth()->user()->notifications()->latest()->paginate(config('utility.pagination.per_page'));

        return inertia('Frontend/Notifications/List', [
            'notifications' => $notifications,
            'pagination' => $notifications->toArray(),
        ]);
    }

    public function show(Notification $notification){

        $notification->markAsRead();
        if($notification->target_type == Notification::NEW_EXAM || $notification->target_type == Notification::REMIND_EXAM){
            $exam = Exam::findOrFail($notification->target_id);
            $examStatusMap = ExamStatusEnum::statusToRoute();
            $examStatus = $examStatusMap[$exam->exam_status] ?? Exam::EXAM_STATUS_SCHEDULED;
            return redirect()->route('exams.details', [$examStatus, $exam->uuid]);
        }else if($notification->target_type == Notification::RESULT_PUBLISH){
            return redirect()->route('result-and-rank');
        }
        return redirect()->back();
    }

    public function markAllRead()
    {
        Notification::markAllAsReadForUser(auth()->id());
        return redirect()->back();
    }
}
